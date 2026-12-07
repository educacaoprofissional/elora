const BRAILLE = {
  A:[1], B:[1,2], C:[1,4], D:[1,4,5], E:[1,5], F:[1,2,4], G:[1,2,4,5],
  H:[1,2,5], I:[2,4], J:[2,4,5], K:[1,3], L:[1,2,3], M:[1,3,4],
  N:[1,3,4,5], O:[1,3,5], P:[1,2,3,4], Q:[1,2,3,4,5], R:[1,2,3,5],
  S:[2,3,4], T:[2,3,4,5], U:[1,3,6], V:[1,2,3,6], W:[2,4,5,6],
  X:[1,3,4,6], Y:[1,3,4,5,6], Z:[1,3,5,6]
};
const WORDS = ["CASA","BOLA","GATO","LIVRO","MESA","SAPO","DADO","PATO","RATO","SOL"];
const PHRASES = ["EU AMO LER","O GATO PULA","HOJE TEM SOL","A BOLA E AZUL","EU VOU A ESCOLA"];

let currentView = "home";
let selectedLetter = "A";
let targetByType = {words: WORDS[0], phrases: PHRASES[0]};
let port = null, writer = null, reader = null;
let reading = false;
let disconnecting = false;
let writeQueue = Promise.resolve();
let hardwareBusy = false;
let serialBuffer = "";
let fontScale = Number(localStorage.getItem("brailleUpFontScale") || 1);
let highContrast = localStorage.getItem("brailleUpHighContrast") === "true";
let attempts = Number(localStorage.getItem("brailleUpAttempts") || 0);
let correct = Number(localStorage.getItem("brailleUpCorrect") || 0);
const viewOrder = ["home","letters","words","phrases","free","progress"];

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

function setMessage(text, speakIt=false){
  $("#messageText").textContent = text;
  if(speakIt) speak(text);
}
function speak(text, opts={}){
  document.getElementById("eloraMusic")?.pause();
  if(!("speechSynthesis" in window) || !String(text).trim()) return;
  speechSynthesis.cancel();
  const resumeMusic = window.eloraPauseForSpeech?.();
  const u = new SpeechSynthesisUtterance(String(text));
  u.lang = "pt-BR";
  u.rate = opts.rate || .88;
  const voices = speechSynthesis.getVoices();
  const v = voices.find(v=>v.lang?.toLowerCase().startsWith("pt-br")) || voices.find(v=>v.lang?.toLowerCase().startsWith("pt"));
  if(v) u.voice = v;
  u.onend = u.onerror = () => resumeMusic?.();
  speechSynthesis.speak(u);
}
function normalizeText(v){
  return String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[.,!?;:]/g,"").replace(/\s+/g," ").trim();
}
function randomDifferent(list,current){
  if(list.length<2) return list[0];
  let n=current;
  while(n===current) n=list[Math.floor(Math.random()*list.length)];
  return n;
}
function renderBraille(container, letter){
  const active = BRAILLE[letter] || [];
  container.innerHTML = "";
  [1,4,2,5,3,6].forEach(dot=>{
    const s=document.createElement("span");
    s.className="braille-dot"+(active.includes(dot)?" active":"");
    s.setAttribute("aria-hidden","true");
    s.textContent=dot;
    container.appendChild(s);
  });
  container.setAttribute("aria-label", active.length ? `Letra ${letter}. Pontos ${active.join(", ")}.` : "Nenhum ponto ativo.");
}
function updatePager(){
  const indicator = document.getElementById("pageIndicator");
  const prevBtn = document.getElementById("prevView");
  const nextBtn = document.getElementById("nextView");
  const idx = viewOrder.indexOf(currentView);
  const labels = {home:"Início",letters:"Aprender letras",words:"Palavras",phrases:"Frases",free:"Digitação livre",progress:"Progresso"};
  if(indicator) indicator.textContent = `Página ${idx + 1} de ${viewOrder.length} · ${labels[currentView] || currentView}`;
  if(prevBtn) prevBtn.disabled = idx <= 0;
  if(nextBtn) nextBtn.disabled = idx >= viewOrder.length - 1;
}
function goRelative(step){
  const idx = viewOrder.indexOf(currentView);
  const next = viewOrder[idx + step];
  if(next) showView(next);
}
function showView(name){
  currentView=name;
  $$(".view").forEach(v=>v.classList.remove("active"));
  $(`#view-${name}`).classList.add("active");
  $$(".nav-btn").forEach(b=>{
    const on=b.dataset.view===name;
    b.classList.toggle("current",on);
    if(on) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current");
  });
  $("#conteudo").focus();
  if(name==="words" || name==="phrases"){
    newChallenge(name,true);
    setTimeout(()=> (name==="words"?$("#wordAnswer"):$("#phraseAnswer")).focus(),0);
  }
  if(name==="progress") updateProgress();
  updatePager();
}
function announceLetter(letter){
  selectedLetter=letter;
  $$(".letter-btn").forEach(b=>{
    const on=b.dataset.letter===letter;
    b.classList.toggle("selected",on);
    b.setAttribute("aria-pressed",String(on));
  });
  $("#selectedLetter").textContent=letter;
  $("#activePoints").textContent=(BRAILLE[letter]||[]).join(" • ");
  renderBraille($("#letterBraille"),letter);
  const msg=`Letra ${letter}. Pontos ${(BRAILLE[letter]||[]).join(" e ")}.`;
  setMessage(msg,true);
  // Acionamento físico somente por botão explícito.
}
function hardwareMessage(message){
  const el = $("#hardwareState");
  if(el) el.textContent = `Hardware: ${message}`;
}
function logSerial(message, received=true){
  const log = $("#serialLog");
  if(!log) return;
  const at = new Date().toLocaleTimeString("pt-BR");
  log.textContent += `[${at}] ${received ? "Arduino" : "Site"}: ${message}\n`;
  if(log.textContent.length > 12000) log.textContent = log.textContent.slice(-8500);
  log.scrollTop = log.scrollHeight;
}
function handleArduinoLine(line){
  line = line.trim();
  if(!line) return;
  logSerial(line);
  if(line.startsWith("ACK:CHAR:")) {
    hardwareMessage(`letra ${line.slice(9)} recebida; preparando acionamento.`);
  } else if(line.startsWith("ON:")) {
    hardwareBusy = true;
    hardwareMessage(`pontos acionados: ${line.slice(3).replaceAll(":", " • ")}. Não toque nos mecanismos durante testes.`);
  } else if(line.startsWith("OFF:")) {
    hardwareBusy = false;
    hardwareMessage("pontos abaixados; aguardando resfriamento.");
  } else if(line.startsWith("COOLDOWN:")) {
    hardwareBusy = false;
    hardwareMessage(`descanso térmico: ${line.slice(9)} ms restantes.`);
  } else if(line === "READY") {
    hardwareMessage("Arduino pronto para receber letras.");
  } else if(line.startsWith("BUSY:")) {
    hardwareMessage(`comando recusado: ${line.slice(5)}. Aguarde o descanso.`);
  } else if(line.startsWith("ERR:")) {
    hardwareMessage(`erro: ${line.slice(4)}`);
  } else if(line.startsWith("STATUS:")) {
    hardwareMessage(line.slice(7).replaceAll(":", " — "));
  }
}
async function readSerialLoop(){
  if(!port?.readable) return;
  const decoder = new TextDecoder();
  try {
    reader = port.readable.getReader();
    reading = true;
    while(true){
      const {value,done} = await reader.read();
      if(done) break;
      serialBuffer += decoder.decode(value, {stream:true});
      if(serialBuffer.length > 2048) serialBuffer = serialBuffer.slice(-1024);
      let idx;
      while((idx=serialBuffer.indexOf("\n"))!==-1){
        handleArduinoLine(serialBuffer.slice(0,idx).replace(/\r/g,""));
        serialBuffer = serialBuffer.slice(idx+1);
      }
    }
  } catch(e){
    if(!disconnecting){
      hardwareMessage(`falha na leitura da porta: ${e.message}`);
    }
  } finally {
    try{reader?.releaseLock()}catch(e){}
    reader=null;
    reading=false;
  }
}
function markSerialConnected(connected){
  $("#serialStatus").classList.toggle("connected",connected);
  $("#serialStatus").innerHTML = `<span class="status-dot"></span>${connected ? "Conectada" : "Desconectada"}`;
  $("#connectSerial").textContent=connected ? "Desconectar" : "Conectar Arduino";
  $("#sendLetter").disabled=!connected;
  $("#stopHardware").disabled=!connected;
  $("#testHardware").disabled=!connected;
}
async function connectSerial(){
  if(port){ await disconnectSerial(); return; }
  if(!( "serial" in navigator )){
    setMessage("Web Serial não está disponível. Abra o site HTTPS no Chrome ou Edge para computador.",true);
    return;
  }
  try{
    const selected = await navigator.serial.requestPort();
    await selected.open({baudRate:9600});
    port=selected;
    writer=port.writable.getWriter();
    disconnecting=false;
    serialBuffer="";
    markSerialConnected(true);
    hardwareMessage("conectado. Aguarde a inicialização do Arduino.");
    setMessage("Arduino conectado por USB. Selecione uma letra e use Enviar letra ao Arduino.",true);
    readSerialLoop(); // leitura independente; não trava a página
  }catch(e){
    hardwareMessage(`não foi possível conectar: ${e.message}`);
    setMessage(`Erro na conexão USB: ${e.message}`);
    try{if(writer){writer.releaseLock();writer=null}}catch(_){}
    try{if(port) await port.close()}catch(_){}
    port=null;
    markSerialConnected(false);
  }
}
async function disconnectSerial(){
  if(!port) return;
  disconnecting=true;
  try { await sendCommand("CLEAR"); } catch(e){}
  try { await writeQueue; } catch(e){}
  try { await reader?.cancel(); } catch(e){}
  try { writer?.releaseLock(); } catch(e){}
  writer=null;
  try { await port.close(); } catch(e){}
  port=null;
  hardwareBusy=false;
  markSerialConnected(false);
  hardwareMessage("desconectado.");
  disconnecting=false;
}
async function sendCommand(cmd){
  if(!writer){ setMessage("Conecte o Arduino antes de enviar comandos."); return; }
  const data = new TextEncoder().encode(cmd+"\n");
  writeQueue=writeQueue.catch(()=>{}).then(async()=>{
    if(!writer) return;
    await writer.write(data);
    logSerial(cmd,false);
  });
  try { await writeQueue; }
  catch(e){ hardwareMessage(`não foi possível enviar ${cmd}: ${e.message}`); }
}
function newChallenge(type,speakNow=false){
  const list=type==="words"?WORDS:PHRASES;
  targetByType[type]=randomDifferent(list,targetByType[type]);
  const input=type==="words"?$("#wordAnswer"):$("#phraseAnswer");
  input.value="";
  const label=type==="words"?"palavra":"frase";
  setMessage(`Novo desafio preparado. Ouça a ${label}.`);
  if(speakNow) speak(`Digite a ${label}: ${targetByType[type]}`);
}
function hearChallenge(type){
  const label=type==="words"?"palavra":"frase";
  setMessage(`Repetindo a ${label}: ${targetByType[type]}.`);
  speak(`Digite: ${targetByType[type]}`);
}
function checkAnswer(type,input){
  const answer=input.value;
  if(!answer.trim()){
    setMessage("Digite uma resposta antes de verificar.",true); return;
  }
  attempts++;
  if(normalizeText(answer)===normalizeText(targetByType[type])){
    correct++;
    setMessage(`Muito bem! Você escreveu ${targetByType[type]} corretamente.`,true);
  }else{
    setMessage("Ainda não está igual. Você pode ouvir novamente e tentar outra vez.",true);
  }
  saveProgress();
}
function saveProgress(){
  localStorage.setItem("brailleUpAttempts",attempts);
  localStorage.setItem("brailleUpCorrect",correct);
  updateProgress();
}
function updateProgress(){
  const accuracy=attempts?Math.round(correct/attempts*100):0;
  $("#attempts").textContent=attempts;
  $("#correct").textContent=correct;
  $("#accuracy").textContent=accuracy+"%";
  $("#progressFill").style.width=accuracy+"%";
  $(".progress-track").setAttribute("aria-valuenow",accuracy);
  $("#progressText").textContent=attempts?`Você acertou ${correct} de ${attempts} tentativas.`:"Faça uma atividade para começar a registrar seu progresso.";
}
function speakKey(e,enabled){
  if(!enabled) return;
  if(e.key.length===1 && /[a-zA-ZÀ-ÿ0-9]/.test(e.key)) speak(e.key.toUpperCase(),{rate:.82});
  else if(e.key==="Backspace") speak("apagou",{rate:.82});
  else if(e.key===" ") speak("espaço",{rate:.82});
}

document.addEventListener("DOMContentLoaded",()=>{
  document.documentElement.style.setProperty("--font-scale",fontScale);
  if(highContrast){
    document.documentElement.dataset.contrast="high";
    $("#contrast").textContent="Contraste normal";
    $("#contrast").setAttribute("aria-pressed","true");
  }
  if(!("serial" in navigator)){
    $("#serialHelp").textContent="Para conexão USB direta com Arduino, use Chrome ou Edge no computador.";
  }

  renderBraille($("#heroBraille"),"B");
  renderBraille($("#letterBraille"),"A");

  const alphabet=$("#alphabet");
  Object.keys(BRAILLE).forEach(letter=>{
    const b=document.createElement("button");
    b.className="letter-btn"+(letter==="A"?" selected":"");
    b.type="button"; b.textContent=letter; b.dataset.letter=letter;
    b.setAttribute("aria-pressed",String(letter==="A"));
    b.addEventListener("click",()=>announceLetter(letter));
    alphabet.appendChild(b);
  });

  $$(".nav-btn").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
  $$("[data-go]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.go)));
  document.getElementById("prevView")?.addEventListener("click",()=>goRelative(-1));
  document.getElementById("nextView")?.addEventListener("click",()=>goRelative(1));
  $("#orientation").addEventListener("click",()=>speak("Bem-vindo ao Elora. Você pode aprender letras, praticar palavras, praticar frases curtas ou usar a digitação livre."));
  $("#readMessage").addEventListener("click",()=>speak($("#messageText").textContent));

  $("#fontUp").addEventListener("click",()=>{
    fontScale=Math.min(1.35,+(fontScale+.1).toFixed(2));
    document.documentElement.style.setProperty("--font-scale",fontScale);
    localStorage.setItem("brailleUpFontScale",fontScale);
  });
  $("#fontDown").addEventListener("click",()=>{
    fontScale=Math.max(.9,+(fontScale-.1).toFixed(2));
    document.documentElement.style.setProperty("--font-scale",fontScale);
    localStorage.setItem("brailleUpFontScale",fontScale);
  });
  $("#contrast").addEventListener("click",()=>{
    highContrast=!highContrast;
    document.documentElement.dataset.contrast=highContrast?"high":"normal";
    $("#contrast").textContent=highContrast?"Contraste normal":"Alto contraste";
    $("#contrast").setAttribute("aria-pressed",String(highContrast));
    localStorage.setItem("brailleUpHighContrast",highContrast);
  });

  $("#connectSerial").addEventListener("click",connectSerial);
  $("#stopHardware").addEventListener("click",()=>sendCommand("CLEAR"));
  $("#testHardware").addEventListener("click",()=>{if(confirm("Confirme: alimentação dos solenoides desligada. Testar somente os relés?")) sendCommand("TEST")});
  $("#repeatLetter").addEventListener("click",()=>announceLetter(selectedLetter));
  $("#sendLetter").addEventListener("click",()=>sendCommand(`CHAR:${selectedLetter}`));

  $$(".practice-view").forEach(view=>{
    const type=view.id==="view-words"?"words":"phrases";
    view.querySelector(".hearChallenge").addEventListener("click",()=>hearChallenge(type));
    view.querySelector(".nextChallenge").addEventListener("click",()=>newChallenge(type,true));
    const form=view.querySelector(".practiceForm");
    const input=view.querySelector(".answerInput");
    const speakKeys=view.querySelector(".speakKeys");
    form.addEventListener("submit",e=>{e.preventDefault();checkAnswer(type,input)});
    input.addEventListener("keydown",e=>speakKey(e,speakKeys.checked));
  });

  $("#freeText").addEventListener("keydown",e=>speakKey(e,$("#freeSpeakKeys").checked));
  $("#readFreeText").addEventListener("click",()=>speak($("#freeText").value));
  $("#clearFreeText").addEventListener("click",()=>{$("#freeText").value="";setMessage("Área de escrita limpa.",true)});

  $("#resetProgress").addEventListener("click",()=>{
    if(confirm("Deseja zerar todas as tentativas e acertos registrados neste computador?")){
      attempts=0;correct=0;saveProgress();setMessage("Progresso zerado.",true);
    }
  });

  updateProgress();
  updatePager();
});

if("serial" in navigator){
  navigator.serial.addEventListener("disconnect",async e=>{
    if(port && e.target===port && !disconnecting) await disconnectSerial();
  });
}

