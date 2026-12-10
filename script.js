(function(){
var h=document.getElementById('ht');
h.innerHTML=h.textContent.split(' ').map(function(w,i){return '<span style="--i:'+i+'">'+w+'</span>'}).join(' ');
var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var els=document.querySelectorAll('[data-r],.im,.sec');
if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
els.forEach(function(e){io.observe(e)});
var links=[].slice.call(document.querySelectorAll('#nav a'));
var ids=['story','work','skills','resume','contact'];
var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var id=e.target.id;if(id==='volunteer')id='work';links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+id)})}})},{rootMargin:'-35% 0px -60% 0px'});
['story','work','volunteer','skills','resume','contact'].forEach(function(i){so.observe(document.getElementById(i))});
var intro=document.getElementById('intro');
so.observe(intro);
if(rm)return;
if(window.CSS&&CSS.supports&&CSS.supports('animation-timeline','scroll()'))return;
var hero=document.querySelector('.hero'),cur=0,tgt=0,raf=0;
function tick(){var d=tgt-cur;cur=Math.abs(d)<.002?tgt:cur+d*.2;h.style.opacity=Math.max(0,1-cur*2);raf=cur===tgt?0:requestAnimationFrame(tick)}
addEventListener('scroll',function(){tgt=Math.min(1,scrollY/Math.max(1,hero.offsetHeight));if(!raf)raf=requestAnimationFrame(tick)},{passive:true});
})();;

document.querySelectorAll('.resume-motion').forEach(el=>{el.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--mx',x*22+'px');el.style.setProperty('--my',y*18+'px');el.style.setProperty('--rx',-y*14+'deg');el.style.setProperty('--ry',x*18+'deg')});el.addEventListener('pointerleave',()=>['--mx','--my','--rx','--ry'].forEach(k=>el.style.removeProperty(k)))});

(()=>{const d=document.getElementById('resumePreview');const root=document.documentElement, body=document.body;let saved=null;function unlock(){if(!saved)return;const v=saved;saved=null;body.style.cssText=v.body;root.style.cssText=v.root;root.style.scrollBehavior='auto';window.scrollTo(v.x,v.y);root.style.cssText=v.root;}document.querySelector('.resume-motion').addEventListener('click',()=>{if(d.open)return;saved={x:window.scrollX,y:window.scrollY,body:body.style.cssText,root:root.style.cssText};const gutter=window.innerWidth-root.clientWidth;root.style.overflow='hidden';root.style.overscrollBehavior='none';body.style.position='fixed';body.style.top=-saved.y+'px';body.style.left=-saved.x+'px';body.style.width='calc(100% - '+gutter+'px)';body.style.overflow='hidden';try{d.showModal();d.scrollTop=0;}catch(e){unlock();throw e;}});d.addEventListener('close',unlock);document.getElementById('closeResumePreview').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})})();


/* lock page zoom (resume viewer handles its own pinch) */
(()=>{const inDlg=t=>t&&t.closest&&t.closest('#resumePreview');
['gesturestart','gesturechange','gestureend'].forEach(n=>document.addEventListener(n,e=>e.preventDefault(),{passive:false}));
document.addEventListener('touchmove',e=>{if(e.touches.length>1&&!inDlg(e.target))e.preventDefault()},{passive:false});})();

/* resume viewer: pinch / drag / double-tap / wheel zoom */
(()=>{const d=document.getElementById('resumePreview'),st=document.getElementById('zoomStage');if(!d||!st)return;
const im=st.querySelector('img'),hint=st.querySelector('.zoom-hint'),MAX=5,P=new Map();
let s=1,x=0,y=0,sw=0,sh=0,W=0,H=0,raf=0,pinch=null,drag=null,multi=false,lastT=0,lastP=null;
function dims(){sw=st.clientWidth;sh=st.clientHeight;W=sw;H=sw*((im.naturalHeight/im.naturalWidth)||1.414)}
function clamp(){const cw=W*s,ch=H*s;x=cw<=sw?(sw-cw)/2:Math.min(0,Math.max(sw-cw,x));y=ch<=sh?(sh-ch)/2:Math.min(0,Math.max(sh-ch,y))}
function paint(){raf=0;clamp();im.style.transform='translate('+x+'px,'+y+'px) scale('+s+')'}
function req(){if(!raf)raf=requestAnimationFrame(paint)}
function zoomAt(ns,cx,cy){ns=Math.min(MAX,Math.max(1,ns));const k=ns/s;x=cx-(cx-x)*k;y=cy-(cy-y)*k;s=ns;req()}
function anim(fn){st.classList.add('anim');fn();setTimeout(()=>st.classList.remove('anim'),300)}
function reset(){dims();s=1;x=0;y=0;paint()}
function seen(){hint.classList.add('off')}
function rel(e){const r=st.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
st.addEventListener('pointerdown',e=>{st.setPointerCapture(e.pointerId);P.set(e.pointerId,rel(e));seen();dims();
 if(P.size===2){multi=true;const[a,b]=[...P.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2};drag=null}
 else if(P.size===1){const p=P.get(e.pointerId);drag={x:p.x,y:p.y,ox:x,oy:y,m:0}}});
st.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,rel(e));
 if(P.size===2&&pinch){const[a,b]=[...P.values()],dist=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;
  zoomAt(s*dist/pinch.d,cx,cy);x+=cx-pinch.cx;y+=cy-pinch.cy;pinch.d=dist;pinch.cx=cx;pinch.cy=cy;req()}
 else if(drag&&P.size===1){const p=P.get(e.pointerId);x=drag.ox+p.x-drag.x;y=drag.oy+p.y-drag.y;drag.m=Math.max(drag.m,Math.hypot(p.x-drag.x,p.y-drag.y));req()}});
function up(e){if(!P.has(e.pointerId))return;const p=P.get(e.pointerId);P.delete(e.pointerId);pinch=null;
 if(P.size===1){const q=[...P.values()][0];drag={x:q.x,y:q.y,ox:x,oy:y,m:99}}
 if(P.size===0){const tap=!multi&&drag&&drag.m<8;drag=null;multi=false;
  if(tap&&e.type==='pointerup'){const t=Date.now();if(t-lastT<320&&lastP&&Math.hypot(p.x-lastP.x,p.y-lastP.y)<30){anim(()=>s>1.05?(s=1,x=0,y=0,req()):zoomAt(2.5,p.x,p.y));lastT=0}else{lastT=t;lastP=p}}}}
st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
st.addEventListener('wheel',e=>{e.preventDefault();seen();const r=rel(e);if(e.ctrlKey||e.metaKey)zoomAt(s*Math.exp(-e.deltaY*.01),r.x,r.y);else{x-=e.deltaX;y-=e.deltaY;req()}},{passive:false});
document.getElementById('zIn').addEventListener('click',()=>{seen();dims();anim(()=>zoomAt(s*1.6,sw/2,sh/2))});
document.getElementById('zOut').addEventListener('click',()=>{seen();dims();anim(()=>zoomAt(s/1.6,sw/2,sh/2))});
document.getElementById('zFit').addEventListener('click',()=>{seen();dims();anim(()=>{s=1;x=0;y=0;req()})});
d.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='=')document.getElementById('zIn').click();else if(e.key==='-')document.getElementById('zOut').click();else if(e.key==='0')document.getElementById('zFit').click()});
document.querySelector('.resume-motion').addEventListener('click',()=>{hint.classList.remove('off');requestAnimationFrame(reset)});
im.addEventListener('load',()=>d.open&&reset());addEventListener('resize',()=>{if(d.open){dims();req()}});})();

/* resume cards follow phone tilt */
(()=>{const el=document.querySelector('.resume-motion');if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const btn=document.getElementById('tiltBtn');let bg=null,bb=null,tx=0,ty=0,cx=0,cy=0,raf=0,vis=false,got=false;
const cl=v=>Math.max(-1,Math.min(1,v));
function loop(){cx+=(tx-cx)*.12;cy+=(ty-cy)*.12;el.style.setProperty('--mx',cx*22+'px');el.style.setProperty('--my',cy*18+'px');el.style.setProperty('--rx',-cy*10+'deg');el.style.setProperty('--ry',cx*14+'deg');raf=(Math.abs(tx-cx)>.001||Math.abs(ty-cy)>.001)?requestAnimationFrame(loop):0}
function on(e){if(e.gamma==null||e.beta==null)return;if(!got){got=true;el.classList.add('tilting');if(btn)btn.hidden=true}
 if(bg===null){bg=e.gamma;bb=e.beta}bg+=(e.gamma-bg)*.015;bb+=(e.beta-bb)*.015;tx=cl((e.gamma-bg)/18);ty=cl((e.beta-bb)/18);if(vis&&!raf)raf=requestAnimationFrame(loop)}
if('IntersectionObserver' in window)new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(loop)}).observe(el);else vis=true;
addEventListener('deviceorientation',on);
const needs=typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function';
if(needs){let asking=false;const evs=['touchend','click'];
 const ask=()=>{if(asking)return;asking=true;DeviceOrientationEvent.requestPermission().then(r=>{if(r==='granted')addEventListener('deviceorientation',on);if(r==='granted'||r==='denied')evs.forEach(n=>removeEventListener(n,ask))}).catch(()=>{}).then(()=>{asking=false})};
 evs.forEach(n=>addEventListener(n,ask,{passive:true}))}
})();
