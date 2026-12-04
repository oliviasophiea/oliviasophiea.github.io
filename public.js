/* Publieke versie: verbergt alle bewerkknoppen en schakelt slepen/tekst bewerken uit voor bezoekers. */
(function(){
/* vaste pagina-ID per pagina: de opgeslagen teksten/foto's/lijstjes horen bij de oorspronkelijke bestandsnamen */
var ID={"":"Olivia%20-%20Strik.html","index":"Olivia%20-%20Strik.html","projecten":"Olivia%20-%20Strik%20Projecten.html","moodboards-grafisch":"Project%20-%20Moodboards%20-%20Grafisch.html","mout-hilversum":"Project%20-%20Mout%20Hilversum.html","eigen-werk":"Project%20-%20Eigen%20werk.html","de-fortwachter":"Project%20-%20De%20Fortwachter.html","de-buitenkamer":"Project%20-%20De%20Buitenkamer.html","studio-noort61":"Project%20-%20Studio%20Noort61.html"};
var slug=location.pathname.split("/").pop().replace(/\.html$/,"");window.PAGE_ID=ID.hasOwnProperty(slug)?ID[slug]:slug;
try{sessionStorage.setItem('tx-hint','1')}catch(e){}
var css=document.createElement('style');
css.textContent='.tx-bar,.tx-hint,.ff-bar,.ff-h,.mv-h,.mv-bar,.dg-h,.vk-btn,.slot-ctl,.deco-bar,.ff-toast{display:none!important}.ff.sel,.mv.sel{outline:none!important}.mv,.mv:hover,[data-drag],[data-drag]:hover,.kaft [data-drag]:hover{outline:none!important;cursor:auto!important}.mv,.ff,[data-drag],image-slot{touch-action:auto!important}image-slot::part(image){touch-action:auto!important}';
document.head.appendChild(css);
document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('[data-drag],[title="sleep om te verplaatsen"]').forEach(function(el){el.removeAttribute('title')})});
function editable(t){return t&&t.closest&&t.closest('.mv,.ff,[data-drag]')}
addEventListener('pointerdown',function(e){if(editable(e.target))e.stopPropagation()},true);
addEventListener('dblclick',function(e){e.stopPropagation()},true);
addEventListener('keydown',function(e){var a=document.activeElement;if(a&&/INPUT|TEXTAREA/.test(a.tagName))return;
if(((e.metaKey||e.ctrlKey)&&/^[cvdz]$/i.test(e.key))||e.key==='Delete'||e.key==='Backspace')e.stopPropagation()},true);
})();
