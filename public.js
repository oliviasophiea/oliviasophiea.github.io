/* Publieke versie: verbergt alle bewerkknoppen en schakelt slepen/tekst bewerken uit voor bezoekers. */
(function(){
try{sessionStorage.setItem('tx-hint','1')}catch(e){}
var css=document.createElement('style');
css.textContent='.tx-bar,.tx-hint,.ff-bar,.ff-h,.mv-h,.mv-bar,.dg-h,.vk-btn,.slot-ctl,.deco-bar,.ff-toast{display:none!important}.ff.sel,.mv.sel{outline:none!important}.mv,[data-drag]{cursor:auto}';
document.head.appendChild(css);
function editable(t){return t&&t.closest&&t.closest('.mv,.ff,[data-drag]')}
addEventListener('pointerdown',function(e){if(editable(e.target))e.stopPropagation()},true);
addEventListener('dblclick',function(e){e.stopPropagation()},true);
addEventListener('keydown',function(e){var a=document.activeElement;if(a&&/INPUT|TEXTAREA/.test(a.tagName))return;
if(((e.metaKey||e.ctrlKey)&&/^[cvdz]$/i.test(e.key))||e.key==='Delete'||e.key==='Backspace')e.stopPropagation()},true);
})();
