(()=>{
const lab=document.getElementById('embeddedLab'),frame=document.getElementById('labFrame'),layout=document.querySelector('.layout'),tribute=document.querySelector('.v16-compact');
if(!lab||!frame||!layout||!tribute)return;
let loaded=false,observer;
function adjust(){if(lab.hidden)return;try{const d=frame.contentDocument,m=d?.querySelector('.lab-main');if(!m)return;const height=Math.ceil(m.offsetTop+m.offsetHeight+24);if(height>0&&Math.abs(frame.offsetHeight-height)>2)frame.style.height=height+'px';}catch(e){console.warn('Laboratório:',e)}}
function render(){const active=location.hash==='#laboratorio';document.documentElement.dataset.route=active?'lab':'platform';layout.hidden=active;tribute.hidden=active;lab.hidden=!active;if(active){if(!loaded){loaded=true;frame.src='./laboratorio/?embedded=1'}else{requestAnimationFrame(adjust)}window.scrollTo(0,0);}}
function goLab(){if(location.hash!=='#laboratorio')history.pushState(null,'','#laboratorio');render()}
function goHome(){if(location.hash)history.pushState(null,'',location.pathname+location.search);render();showView('home');window.scrollTo(0,0)}
document.querySelectorAll('a[href="./laboratorio/"]').forEach(a=>a.addEventListener('click',e=>{if(e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();goLab()}}));
frame.addEventListener('load',()=>{try{const d=frame.contentDocument,m=d?.querySelector('.lab-main');if(!m)return;frame.contentWindow.eloraPauseForSpeech=()=>window.eloraPauseForSpeech?.();observer?.disconnect();observer=new ResizeObserver(adjust);observer.observe(m);adjust();d.querySelectorAll('a[href="../"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();goHome()}));}catch(e){console.warn('Laboratório:',e)}});
window.addEventListener('resize',adjust);window.addEventListener('popstate',render);window.addEventListener('hashchange',render);render();})();
