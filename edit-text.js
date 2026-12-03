/* Tekst bewerken: zet alle tekst op de pagina bewerkbaar, bewaart per pagina in localStorage. */
(function(){
var KEY='st-text-'+location.pathname.split('/').pop();
var saved={};try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
var SKIP='script,style,image-slot,.slot-ctl,.mv-h,.mv-bar,.tx-bar,.ff,.ff-bar,.ed,.marq-tr span+span';
function hasText(el){for(var n=el.firstChild;n;n=n.nextSibling)if(n.nodeType===3&&n.nodeValue.trim())return true;return false}
function path(el){var p=[];while(el&&el!==document.body){var i=0,s=el;while((s=s.previousElementSibling))i++;p.unshift(i);el=el.parentElement}return p.join('.')}
var els=[];
document.body.querySelectorAll('*').forEach(function(el){
if(el.closest(SKIP)||!hasText(el))return;
if(el.parentElement&&els.indexOf(el.parentElement)>-1)return;
var k=path(el);el.dataset.tk=k;els.push(el);
if(saved[k]!=null)el.innerHTML=saved[k];
});
function save(){try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}}
var on=false;
var css=document.createElement('style');
css.textContent='body.tx-on [data-tk]{outline:1px dashed rgba(43,37,34,.35);outline-offset:2px;cursor:text}body.tx-on [data-tk]:focus{outline:1.5px solid #9eaa84;background:rgba(255,255,255,.4)}'+
'.tx-bar{position:fixed;right:18px;bottom:18px;z-index:300;display:flex;gap:8px}.tx-bar button{appearance:none;border:1px solid #2b2522;background:#fff;color:#2b2522;font:400 10px/1 "Jost",sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:9px 14px;cursor:pointer}'+
'.tx-one{outline:1.5px solid #9eaa84!important;outline-offset:2px;background:rgba(255,255,255,.4);cursor:text}.tx-hint{position:fixed;right:18px;bottom:60px;z-index:301;max-width:300px;background:#2b2522;color:#f9f6ef;font:400 12px/1.5 "Jost",sans-serif;padding:12px 16px;transition:opacity .5s}.tx-bar button.main{background:#9eaa84;font-size:12px;padding:12px 18px}.tx-bar button:hover{background:#f9e3e3}.tx-bar .rs{display:none}body.tx-on .tx-bar .rs{display:block}';
document.head.appendChild(css);
var bar=document.createElement('div');bar.className='tx-bar';
bar.innerHTML='<button type="button" class="rs">herstel tekst</button><button type="button" class="main">✎ tekst bewerken</button>';
document.body.appendChild(bar);
var mainB=bar.querySelector('.main');
function set(v){on=v;document.body.classList.toggle('tx-on',on);mainB.textContent=on?'✓ klaar':'✎ tekst bewerken';
els.forEach(function(el){if(on)el.setAttribute('contenteditable','true');else el.removeAttribute('contenteditable')});
if(!on&&document.activeElement)document.activeElement.blur()}
mainB.addEventListener('click',function(){set(!on)});
bar.querySelector('.rs').addEventListener('click',function(){if(!confirm('Alle tekst op deze pagina terugzetten naar het origineel?'))return;localStorage.removeItem(KEY);location.reload()});
document.addEventListener('input',function(e){var el=e.target.closest&&e.target.closest('[data-tk]');if(!el)return;saved[el.dataset.tk]=el.innerHTML;save()});
document.addEventListener('click',function(e){if(on&&e.target.closest('a')&&!e.target.closest('.tx-bar')){e.preventDefault()}},true);
document.addEventListener('paste',function(e){if(!on||!e.target.closest('[data-tk]'))return;e.preventDefault();document.execCommand('insertText',false,(e.clipboardData||window.clipboardData).getData('text'))});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(on)set(false);else if(document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.tk)document.activeElement.blur()}});
document.addEventListener('dblclick',function(e){if(on)return;var el=e.target.closest&&e.target.closest('[data-tk]');if(!el||el.closest('a'))return;e.preventDefault();el.setAttribute('contenteditable','true');el.classList.add('tx-one');el.focus();var r=document.caretRangeFromPoint&&document.caretRangeFromPoint(e.clientX,e.clientY);if(r){var s=getSelection();s.removeAllRanges();s.addRange(r)}
el.addEventListener('blur',function off(){el.removeEventListener('blur',off);el.classList.remove('tx-one');if(!on)el.removeAttribute('contenteditable')})},true);
if(!sessionStorage.getItem('tx-hint')){sessionStorage.setItem('tx-hint','1');var t=document.createElement('div');t.className='tx-hint';t.textContent='Tip: dubbelklik op een tekst om te typen, of klik op ✎ tekst bewerken voor alles (ook knoppen en menu).';document.body.appendChild(t);setTimeout(function(){t.style.opacity=0},6000);setTimeout(function(){t.remove()},6600)}
})();
