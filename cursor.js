/* Sterren-cursor: kleine ster, mini-sterretjes als je over iets klikbaars beweegt. */
(function(){
if(!matchMedia('(pointer:fine)').matches)return;
var STAR="polygon(50% 0,53.5% 32%,57% 42%,64% 46%,82% 50%,64% 54%,57% 58%,53.5% 68%,50% 100%,46.5% 68%,43% 58%,36% 54%,18% 50%,36% 46%,43% 42%,46.5% 32%)";
var css=document.createElement('style');
css.textContent='body.star-cur,body.star-cur *{cursor:none!important}'+
'body.star-cur [contenteditable="true"],body.star-cur [contenteditable="true"] *{cursor:text!important}'+
'.sc-star{position:fixed;left:0;top:0;width:32px;height:32px;margin:-16px 0 0 -16px;pointer-events:none;z-index:100000;transition:transform .25s cubic-bezier(.2,.7,.3,1),opacity .15s;filter:drop-shadow(0 0 .6px #6e5228) drop-shadow(0 1px 2px rgba(80,60,30,.55))}'+
'.sc-star i{position:absolute;inset:0;background:linear-gradient(160deg,#ecd6a6 0%,#c9a465 45%,#9c7a43 100%);clip-path:'+STAR+'}'+
'.sc-star i+i{inset:0;background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.9) 0 6%,transparent 22%);clip-path:none}'+
'.sc-star.hot{transform:scale(1.4) rotate(12deg)}'+
'.sc-star.press{transform:scale(.8)}.sc-star.off{opacity:0}'+
'.sc-mini{position:fixed;width:var(--s);height:var(--s);margin:calc(var(--s)/-2) 0 0 calc(var(--s)/-2);pointer-events:none;z-index:99999;background:var(--c);clip-path:'+STAR+';animation:scMini .9s ease-out forwards}'+
'@keyframes scMini{0%{opacity:1;transform:translate(0,0) scale(1) rotate(0)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.2) rotate(140deg)}}';
document.head.appendChild(css);
var c=document.createElement('div');c.className='sc-star';c.innerHTML='<i></i><i></i>';
function mount(){document.body.appendChild(c);document.body.classList.add('star-cur')}
if(document.body)mount();else addEventListener('DOMContentLoaded',mount);
var HOT='a,button,[role="link"],.ph,image-slot,.ff,.mv,.pcard,.wcard,.btn,label,summary';
var COLS=['#d9bb80','#c9a465','#b48e52','#e2c792','#d99aa0'];
var last=0,lx=0,ly=0;
addEventListener('mousemove',function(e){
c.style.left=e.clientX+'px';c.style.top=e.clientY+'px';
var t=e.target,ed=t.closest&&t.closest('[contenteditable="true"]');
c.classList.toggle('off',!!ed);
var hot=!ed&&!!(t.closest&&t.closest(HOT));c.classList.toggle('hot',hot);
var now=performance.now(),d=Math.hypot(e.clientX-lx,e.clientY-ly);
if(now-last<(hot?40:60)||d<6)return;last=now;lx=e.clientX;ly=e.clientY;
var m=document.createElement('div');m.className='sc-mini';
m.style.left=(e.clientX+Math.random()*12-6)+'px';m.style.top=(e.clientY+Math.random()*12-6)+'px';
m.style.setProperty('--s',(hot?7:5)+Math.random()*(hot?8:5)+'px');
m.style.setProperty('--c',COLS[Math.floor(Math.random()*COLS.length)]);
m.style.setProperty('--dx',(Math.random()*24-12)+'px');m.style.setProperty('--dy',(8+Math.random()*16)+'px');
document.body.appendChild(m);setTimeout(function(){m.remove()},900);
},{passive:true});
addEventListener('mousedown',function(){c.classList.add('press')});
addEventListener('mouseup',function(){c.classList.remove('press')});
document.addEventListener('mouseleave',function(){c.classList.add('off')});
document.addEventListener('mouseenter',function(){c.classList.remove('off')});
})();
