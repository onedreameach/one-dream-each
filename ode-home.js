/* Home: real dream count + latest dreams preview. Read-only, uses /api/dreams. */
(function(){
  var GOAL=1000000, cnt=document.getElementById('ode-live-count'), bar=document.getElementById('ode-live-bar'), wall=document.getElementById('ode-wallprev');
  if(!cnt) return;
  var COLORS=['#9a86ff','#5ed3c8','#f2b866','#ff8fa3'];
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  fetch('/api/dreams?limit=3&page=1&sort=newest',{cache:'no-store'}).then(function(r){return r.ok?r.json():Promise.reject()}).then(function(d){
    var n=Number(d.count)||0; cnt.textContent=n.toLocaleString();
    if(bar) bar.style.width=Math.max(0.3,n/GOAL*100)+'%';
    (d.dreams||[]).forEach(function(x,i){
      var a=el('a','ode-dcard'); a.href='/dream/'+encodeURIComponent(x.dream_number); a.style.setProperty('--c',COLORS[i%4]); a.style.textDecoration='none';
      a.appendChild(el('span','ode-dcard__num','Dream #'+String(x.dream_number).padStart(6,'0')));
      a.appendChild(el('p','ode-dcard__text',x.dream_text||''));
      var m=el('div','ode-dcard__meta'); m.appendChild(el('span','ode-dcard__who',x.nickname||'Anonymous')); m.appendChild(el('span','',x.country||'')); a.appendChild(m);
      wall.appendChild(a);
    });
  }).catch(function(){cnt.textContent='—'});
})();
