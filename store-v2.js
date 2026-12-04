/* Bewaart alle site-aanpassingen (st-… keys) in projectbestanden i.p.v. alleen in de browser.
   Elke key = eigen bestand .ps-<key>.state.json. Laden zonder ?query (anders 403).
   v2: de editor weigert een bestand te overschrijven dat de pagina niet eerst via fetch() heeft gelezen
   (melding "Couldn't save your latest changes…" + herladen). Daarom leest elke opslag het bestand eerst
   met fetch() en schrijft pas daarna; opslagen van dezelfde key gaan netjes na elkaar. */
(function(){
var P=Storage.prototype,g=P.getItem,s=P.setItem,r=P.removeItem,cache={},timers={},queue={};
function norm(k){return String(k).split('?')[0]}
function fn(n){return '.ps-'+n.replace(/[^a-zA-Z0-9_-]/g,'_')+'.state.json'}
function managed(st,k){try{return st===window.localStorage&&typeof k==='string'&&k.indexOf('st-')===0}catch(e){return false}}
function load(n){
if(Object.prototype.hasOwnProperty.call(cache,n))return cache[n];
var v=null,found=false;
if(window.__ST){var f=fn(n);if(Object.prototype.hasOwnProperty.call(window.__ST,f)){v=window.__ST[f];found=true}}else try{var x=new XMLHttpRequest();x.open('GET',fn(n),false);try{x.setRequestHeader('Cache-Control','no-cache')}catch(e){}x.send();
if(x.status===200){var j=JSON.parse(x.responseText);if(j&&'v' in j){v=j.v;found=true}}}catch(e){}
if(!found){try{v=g.call(window.localStorage,n)}catch(e){v=null}}
cache[n]=v;return v}
function seeFirst(n){
if(typeof window.fetch!=='function')return Promise.resolve();
try{return window.fetch(fn(n),{cache:'no-store'}).then(function(res){return res.text()}).catch(function(){})}catch(e){return Promise.resolve()}}
function flush(n){
clearTimeout(timers[n]);delete timers[n];
var go=function(){
var w=window.omelette&&window.omelette.writeFile;if(!w)return;
return seeFirst(n).then(function(){return w(fn(n),JSON.stringify({v:cache[n]}))}).catch(function(){})};
queue[n]=(queue[n]||Promise.resolve()).then(go,go)}
function write(n){clearTimeout(timers[n]);timers[n]=setTimeout(function(){flush(n)},250)}
P.getItem=function(k){return managed(this,k)?load(norm(k)):g.call(this,k)};
P.setItem=function(k,v){if(!managed(this,k))return s.call(this,k,v);var n=norm(k);cache[n]=String(v);try{s.call(this,n,v)}catch(e){}write(n)};
P.removeItem=function(k){if(!managed(this,k))return r.call(this,k);var n=norm(k);cache[n]=null;try{r.call(this,n)}catch(e){}write(n)};
addEventListener('pagehide',function(){for(var n in timers)flush(n)});
})();
