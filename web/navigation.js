(()=>{
const lab=document.getElementById('embeddedLab'),frame=document.getElementById('labFrame'),layout=document.querySelector('.layout'),tribute=document.querySelector('.v16-compact');let loaded=false,observer;
function render(){const active=location.hash==='#laboratorio';layout.hidden=active;tribute.hidden=active;lab.hidden=!active;if(active){if(!loaded){loaded=true;frame.src='./laboratorio/?embedded=1'}window.scrollTo(0,0);}}
function goLab(){if(location.hash!=='#laboratorio')history.pushState(null,'','#laboratorio');render()}
function goHome(){history.pushState(null,'',location.pathname+location.search);render();showView('home');window.scrollTo(0,0)}
document.querySelectorAll('a[href="./laboratorio/"]').forEach(a=>a.addEventListener('click',e=>{if(e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();goLab()}}));
frame.addEventListener('load',()=>{try{const d=frame.contentDocument;if(!d||!d.querySelector('.lab-main'))return;observer?.disconnect();const adjust=()=>{frame.style.height=Math.ceil(d.body.scrollHeight)+'px'};observer=new ResizeObserver(adjust);observer.observe(d.body);adjust();d.querySelectorAll('a[href="../"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();goHome()}));frame.contentWindow.eloraPauseForSpeech=()=>window.eloraPauseForSpeech?.();}catch(e){console.warn('Laboratório:',e)}});
window.addEventListener('popstate',render);render();})();
