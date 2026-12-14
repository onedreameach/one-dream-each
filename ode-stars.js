/* ONEDREAMEACH starfield: light canvas, paused when tab hidden, off for reduced motion */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var c=document.createElement('canvas'); c.id='ode-stars'; c.setAttribute('aria-hidden','true');
  document.body.insertBefore(c,document.body.firstChild);
  var x=c.getContext('2d'),w,h,S=[],dpr=Math.min(devicePixelRatio||1,2),raf;
  function size(){w=c.width=innerWidth*dpr;h=c.height=innerHeight*dpr;
    var n=Math.min(140,Math.round(innerWidth*innerHeight/14000)); S=[];
    for(var i=0;i<n;i++)S.push({x:Math.random()*w,y:Math.random()*h,r:(Math.random()*1.2+.3)*dpr,p:Math.random()*6.28,s:Math.random()*.012+.004,v:(Math.random()*.06+.01)*dpr});}
  function draw(){x.clearRect(0,0,w,h);
    for(var i=0;i<S.length;i++){var s=S[i];s.p+=s.s;s.y-=s.v;if(s.y<0){s.y=h;s.x=Math.random()*w}
      x.globalAlpha=.35+.65*Math.abs(Math.sin(s.p));x.fillStyle=i%9?'#f3eedc':'#f2b866';
      x.beginPath();x.arc(s.x,s.y,s.r,0,6.28);x.fill();}
    raf=requestAnimationFrame(draw);}
  addEventListener('resize',size);
  document.addEventListener('visibilitychange',function(){document.hidden?cancelAnimationFrame(raf):draw()});
  size();draw();
})();
