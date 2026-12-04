/* Losse fotolijstjes: toevoegen, kopiëren/plakken, dupliceren, verslepen, draaien, formaat, stijl, verwijderen. */
(function(){
var KEY='st-frames-'+window.PAGE_ID;
var items=[];try{items=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}
var STY=['white','blue','sage','pink','none'];
var css=document.createElement('style');
css.textContent='.ff-layer{position:absolute;left:0;top:0;width:100%;height:0;z-index:40}'+
'.ff{position:absolute;touch-action:none;background:#e9e4dc;box-sizing:border-box}'+
'.ff image-slot{display:block;width:100%;height:100%}'+
'.ff.s-white{border:6px solid #fff;box-shadow:0 2px 12px rgba(43,37,34,.18)}.ff.s-blue{border:8px solid var(--blue)}.ff.s-sage{border:8px solid var(--sage)}.ff.s-pink{border:8px solid var(--pink-d)}.ff.s-none{background:transparent;border:0}'+
'.ff.s-none image-slot::part(frame){background:transparent}.ff.s-none image-slot::part(image){filter:drop-shadow(0 10px 12px rgba(43,37,34,.25))}'+
'.ff.sel,.mv.sel{outline:1.5px solid var(--sage)!important;outline-offset:3px}'+
'.ff-h{position:absolute;z-index:5;width:30px;height:30px;border-radius:50%;border:1px solid var(--ink);background:#fff;padding:0;cursor:pointer;font:400 14px/28px "Jost",sans-serif;color:var(--ink);text-align:center;display:none;box-shadow:0 2px 6px rgba(43,37,34,.2)}'+
'.ff:hover>.ff-h,.ff.sel>.ff-h,.ff.drag>.ff-h{display:block}.mv:hover>.mv-h.dup{display:block}'+
'.ff-h.rot{left:8px;top:8px;background:var(--sage);cursor:grab}.ff-h.scl{right:8px;bottom:8px;background:var(--pink);cursor:nwse-resize}'+
'.ff-h.del{right:8px;top:8px;background:#b9606c;color:#fff}.ff-h.dup,.mv-h.dup{left:calc(50% - 15px);bottom:8px}.ff-h.sty{left:8px;bottom:8px}'+
'.ff-h.rep{right:44px;top:8px}.mv-h.mdel{right:8px;top:44px;left:auto;bottom:auto;width:30px;height:30px;border-radius:50%;background:#b9606c;color:#fff;font:400 14px/28px "Jost",sans-serif;text-align:center;padding:0}.mv:hover>.mv-h.mdel{display:block}'+
'.ff-bar{position:fixed;left:18px;bottom:60px;z-index:200;display:flex;flex-direction:column;gap:6px;align-items:flex-start}'+
'.ff-bar button{appearance:none;border:1px solid var(--ink);background:var(--sage);color:var(--ink);font:400 11px/1 "Jost",sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:11px 16px;cursor:pointer}'+
'.ff-bar button:hover{background:#fff}.ff-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:400;background:var(--ink);color:#fff;font:400 12px/1 "Jost",sans-serif;padding:10px 16px;transition:opacity .4s}';
document.head.appendChild(css);
var layer=document.createElement('div');layer.className='ff-layer';document.body.appendChild(layer);
var sel=null,clip=null,undo=[];
function pushUndo(fn){undo.push(fn);if(undo.length>30)undo.shift();if(window._updUndo)_updUndo()}
function doUndo(){var f=undo.pop();if(f){f();toast('Teruggezet')}else toast('Niets om terug te zetten');if(window._updUndo)_updUndo()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(items))}catch(e){toast('Opslaan lukt niet: te veel grote foto\'s')}}
function toast(t){var d=document.createElement('div');d.className='ff-toast';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.style.opacity=0},1400);setTimeout(function(){d.remove()},1900)}
function uid(){return 'ff'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function place(el,it){el.style.left='calc(50% + '+it.x+'px)';el.style.top=it.y+'px';el.style.width=it.w+'px';el.style.height=it.h+'px';el.style.rotate=(it.r||0)+'deg';el.style.zIndex=it.z||1;el.className='ff s-'+(it.s||'white')+(el===sel?' sel':'')}
function select(el){if(sel)sel.classList.remove('sel');sel=el;if(el)el.classList.add('sel')}
function slotSrc(slot){var im=slot&&slot.shadowRoot&&slot.shadowRoot.querySelector('img[part=image]');var s=im&&im.getAttribute('src');return slot&&slot.hasAttribute('data-filled')&&s?s:''}
function maxZ(){return items.reduce(function(m,i){return Math.max(m,i.z||1)},1)}
function render(){layer.innerHTML='';items.forEach(build)}
function build(it){
var el=document.createElement('div');el._it=it;
el.innerHTML='<image-slot id="'+it.id+'" placeholder="sleep een foto hierin" fit="'+(it.s==='none'?'contain':'cover')+'"'+(it.src?' src="'+it.src+'"':'')+'></image-slot>'+
'<button type="button" class="ff-h rot" title="draaien (shift = per 15°)">↻</button><button type="button" class="ff-h scl" title="formaat">⤡</button><button type="button" class="ff-h del" title="verwijderen">✕</button><button type="button" class="ff-h dup" title="dupliceren">⧉</button><button type="button" class="ff-h sty" title="andere lijst">◐</button><button type="button" class="ff-h rep" title="andere foto">✎</button>';
layer.appendChild(el);place(el,it);
el.addEventListener('pointerdown',function(e){start(e,el)});
el.querySelector('.del').onclick=function(e){e.stopPropagation();var ix=items.indexOf(it);items.splice(ix,1);if(sel===el)sel=null;save();el.remove();pushUndo(function(){items.splice(ix,0,it);save();build(it)})};
el.querySelector('.dup').onclick=function(e){e.stopPropagation();paste(copyOf(el))};
el.querySelector('.sty').onclick=function(e){e.stopPropagation();it.s=STY[(STY.indexOf(it.s||'white')+1)%STY.length];el.querySelector('image-slot').setAttribute('fit',it.s==='none'?'contain':'cover');place(el,it);save()};
el.querySelector('.rep').onclick=function(e){e.stopPropagation();var sr=el.querySelector('image-slot').shadowRoot,i=sr&&sr.querySelector('input[type=file]');if(i)i.click()};
var slot=el.querySelector('image-slot');
new MutationObserver(function(){if(!slot.hasAttribute('data-filled')&&it.src){delete it.src;slot.removeAttribute('src');save()}setTimeout(function(){alphaCheck(el)},80)}).observe(slot,{attributes:true,attributeFilter:['data-filled']});
setTimeout(function(){alphaCheck(el)},150);
return el}
function start(e,el){
if(e.button!==0||e.target.closest('.del,.dup,.sty,.rep'))return;
select(el);var it=el._it,mode=e.target.classList.contains('rot')?'rot':e.target.classList.contains('scl')?'scl':'move';
var r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,sx=e.clientX,sy=e.clientY;
var o={x:it.x,y:it.y,w:it.w,h:it.h,r:it.r||0},a0=Math.atan2(sy-cy,sx-cx),moved=mode!=='move';
if(mode!=='move'){e.preventDefault();e.stopPropagation()}
function mv(ev){if(!moved){if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<5)return;moved=true}
ev.preventDefault();el.classList.add('drag');var dx=ev.clientX-sx,dy=ev.clientY-sy;
if(mode==='move'){if(ev.shiftKey){if(Math.abs(dx)>Math.abs(dy))dy=0;else dx=0}it.x=o.x+dx;it.y=o.y+dy}
else if(mode==='rot'){it.r=o.r+(Math.atan2(ev.clientY-cy,ev.clientX-cx)-a0)*180/Math.PI;if(ev.shiftKey)it.r=Math.round(it.r/15)*15}
else{var a=-o.r*Math.PI/180,lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a);it.w=Math.max(40,o.w+lx);it.h=ev.shiftKey?it.w*o.h/o.w:Math.max(40,o.h+ly)}
place(el,it)}
function up(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);el.classList.remove('drag');
if(moved){it.z=maxZ()+1;place(el,it);save();var k=function(c){c.stopPropagation();c.preventDefault();removeEventListener('click',k,true)};addEventListener('click',k,true);setTimeout(function(){removeEventListener('click',k,true)},60)}}
addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up)}
function alphaCheck(el){if(!(window.omelette&&window.omelette.writeFile))return;var it=el._it,slot=el.querySelector('image-slot'),src=slotSrc(slot)||it.src;if(!src||it.alphaFor===src)return;
var t=new Image();t.onload=function(){var W=64,H=Math.max(1,Math.round(64*t.height/t.width)),c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');x.drawImage(t,0,0,W,H);
try{var d=x.getImageData(0,0,W,H).data,n=0;for(var i=3;i<d.length;i+=4)if(d[i]<200)n++;it.alphaFor=src;if(n/(W*H)>.02&&it.s!=='none'){it.s='none';slot.setAttribute('fit','contain');place(el,it)}save()}catch(e){}};t.src=src}
function copyOf(el){
if(el._it){var s=slotSrc(el.querySelector('image-slot'));return {w:el._it.w,h:el._it.h,r:el._it.r||0,s:el._it.s,src:s||el._it.src||'',x:el._it.x,y:el._it.y}}
var r=el.getBoundingClientRect(),cs=getComputedStyle(el),bc=cs.borderTopColor,bw=parseFloat(cs.borderTopWidth)||0,st='white';
var cutPh=el.classList.contains('cut')||!!el.querySelector('.ph.cut');
if(cutPh)st='none';else if(bw>=7){var m=bc.match(/\d+/g)||[];var g=+m[1],b=+m[2],rr=+m[0];st=b>rr&&b>g?'blue':g>rr?'sage':'pink'}
var ang=0,rot=cs.rotate;if(rot&&rot!=='none')ang=parseFloat(rot)||0;
var sc=parseFloat(el.style.scale||cs.scale)||1;if(isNaN(sc)||sc<=0)sc=1;var ow=el.offsetWidth*sc,oh=el.offsetHeight*sc;
return {w:ow,h:oh,r:ang,s:st,src:slotSrc(el.querySelector('image-slot')),x:r.left+scrollX+r.width/2-ow/2-innerWidth/2,y:r.top+scrollY+r.height/2-oh/2}}
function paste(c,atView){
var it={id:uid(),w:c.w,h:c.h,r:c.r,s:c.s,z:maxZ()+1};if(c.alphaFor)it.alphaFor=c.alphaFor;
if(c.src)it.src=c.src;
if(atView){it.x=-it.w/2;it.y=scrollY+innerHeight/2-it.h/2}else{it.x=c.x+30;it.y=c.y+30}
items.push(it);save();var el=build(it);select(el);toast(c.src?'Gekopieerd met foto':'Nieuw fotolijstje toegevoegd');return el}
var HKEY='st-hidden-'+window.PAGE_ID,hidden=[];try{hidden=JSON.parse(localStorage.getItem(HKEY))||[]}catch(e){}
function saveH(){try{localStorage.setItem(HKEY,JSON.stringify(hidden))}catch(e){}updRestore()}
var restoreB;function updRestore(){if(restoreB)restoreB.style.display=hidden.length?'':'none'}
function hideMv(el,noUndo){el.style.visibility='hidden';el.style.pointerEvents='none';if(sel===el)sel=null;if(!noUndo){var k=el.dataset.mv;pushUndo(function(){hidden=hidden.filter(function(x){return x!==k});el.style.visibility='';el.style.pointerEvents='';saveH()})}}
// dupliceer- en verwijderknop op bestaande foto's
document.querySelectorAll('.mv').forEach(function(el){
var k=el.dataset.mv;if(hidden.indexOf(k)>-1)hideMv(el,true);
var d=document.createElement('button');d.type='button';d.className='mv-h mdel';d.title='verwijderen';d.textContent='✕';
d.addEventListener('pointerdown',function(e){e.stopPropagation()});
d.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(hidden.indexOf(k)<0)hidden.push(k);hideMv(el);saveH();toast('Lijstje verwijderd')});el.appendChild(d);
el._del=function(){if(hidden.indexOf(k)<0)hidden.push(k);hideMv(el);saveH()};
var b=document.createElement('button');b.type='button';b.className='mv-h dup';b.title='dupliceren';b.textContent='⧉';
b.addEventListener('pointerdown',function(e){e.stopPropagation()});
b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();paste(copyOf(el))});el.appendChild(b);
el.addEventListener('pointerdown',function(){select(el)});
});
document.addEventListener('pointerdown',function(e){if(!e.target.closest('.ff,.mv,.ff-bar'))select(null)});
document.addEventListener('keydown',function(e){
var a=document.activeElement;if(a&&(a.isContentEditable||/INPUT|TEXTAREA/.test(a.tagName)))return;
var mod=e.metaKey||e.ctrlKey;
if(mod&&e.key.toLowerCase()==='c'&&sel){clip=copyOf(sel);toast('Gekopieerd — plak met Ctrl/⌘ + V');e.preventDefault()}
else if(mod&&e.key.toLowerCase()==='v'&&clip){e.preventDefault();var el=paste(clip);clip=copyOf(el)}
else if(mod&&e.key.toLowerCase()==='d'&&sel){e.preventDefault();paste(copyOf(sel))}
else if(mod&&e.key.toLowerCase()==='z'&&!e.shiftKey){e.preventDefault();doUndo()}
else if((e.key==='Delete'||e.key==='Backspace')&&sel&&sel._it){e.preventDefault();var it0=sel._it,ix0=items.indexOf(it0);items.splice(ix0,1);save();sel.remove();sel=null;pushUndo(function(){items.splice(ix0,0,it0);save();build(it0)})}
else if((e.key==='Delete'||e.key==='Backspace')&&sel&&sel._del){e.preventDefault();sel._del();toast('Lijstje verwijderd')}
});
var bar=document.createElement('div');bar.className='ff-bar';bar.innerHTML='<button type="button">+ fotolijstje</button>';document.body.appendChild(bar);
bar.firstChild.onclick=function(){paste({w:240,h:300,r:0,s:'white'},true)};
var undoB=document.createElement('button');undoB.type='button';undoB.textContent='↶ stap terug';undoB.style.background='#fff';bar.appendChild(undoB);undoB.onclick=doUndo;window._updUndo=function(){undoB.style.display=undo.length?'':'none'};_updUndo();
restoreB=document.createElement('button');restoreB.type='button';restoreB.textContent='verwijderde terugzetten';restoreB.style.background='#fff';bar.appendChild(restoreB);
restoreB.onclick=function(){hidden=[];saveH();document.querySelectorAll('.mv').forEach(function(el){el.style.visibility='';el.style.pointerEvents=''})};updRestore();
render();
})();
