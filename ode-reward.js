/* Home claim flow: shows what the dreamer actually receives, next to the live Dream Card. Text only, no new data. */
(function(){
  function start(){
    var card=document.querySelector('.claim-compact-card'); if(!card||document.getElementById('ode-reward')) return;
    var box=document.createElement('aside'); box.id='ode-reward'; box.className='ode-reward';
    var h=document.createElement('b'); h.textContent='What you receive for 1 euro'; box.appendChild(h);
    var ul=document.createElement('ul');
    ['Your own Dream Card, a collectible with a constellation made from your number. Download it, post it, keep it.',
     'A permanent page at onedreameach.com/dream/your-number that nobody can edit or remove.',
     'Your place on the Wall, the Map and the Chain, plus a personal link to invite the next dreamer.',
     'A live count of how many dreams your invite brings in.'].forEach(function(t){var li=document.createElement('li');li.textContent=t;ul.appendChild(li)});
    box.appendChild(ul);
    var f=document.createElement('p'); f.className='ode-reward__founder'; box.appendChild(f);
    card.parentNode.insertBefore(box,card.nextSibling);
    function founder(){var n=parseInt((document.getElementById('next-dream-number')||{}).textContent,10);
      f.textContent=n&&n<=1000?'Dream #'+n+' is among the first 1,000. Those numbers will always be the founding dreams.':'';}
    founder(); var el=document.getElementById('next-dream-number'); if(el) new MutationObserver(founder).observe(el,{childList:true,characterData:true,subtree:true});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
