(() => {
  'use strict';
  const stage = document.getElementById('stage');
  const actor = document.getElementById('actor');
  const toggle = document.getElementById('motion-toggle');
  const label = document.getElementById('motion-label');
  const message = document.getElementById('mascot-message');
  const side = document.getElementById('side-mascot');
  if (!stage || !actor || !toggle || !label || !message || !side) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, timer, sideTimer, step = 0, sideStep = 0;
  let last = { x: .5, y: .53 }, sideVisible = false;
  const acts = [
    { action:'greet', pose:'smile', x:.5,y:.53, text:'こんにちは！', time:3200 },
    { action:'walk', pose:'smile', x:.22,y:.65, text:'ちょっとお散歩。', time:3200 },
    { action:'think', pose:'ponder', x:.25,y:.59, text:'うーん、どうしよう？', time:3500 },
    { action:'swim', pose:'smile', x:.76,y:.43, text:'すいすい、気分転換。', time:3600 },
    { action:'jump', pose:'smile', x:.76,y:.51, text:'ぴょん！', time:2800 },
    { action:'walk', pose:'neutral', x:.42,y:.67, text:'のんびり戻ろう。', time:3200 },
    { action:'think', pose:'think', x:.36,y:.59, text:'ちょっと考え中。', time:2800 },
    { action:'rest', pose:'smile', x:.5,y:.57, text:'ひと休み。', time:4500 },
    { action:'dance', pose:'smile', x:.5,y:.53, text:'今日もいい一日を！', time:3100 }
  ];
  function position(x,y) {
    last={x,y};
    const w=stage.clientWidth, h=stage.clientHeight;
    const aw=actor.offsetWidth, ah=actor.offsetHeight;
    const minX=aw/2+12, maxX=Math.max(minX,w-aw/2-12);
    const minY=ah/2+59, maxY=Math.max(minY,h-ah/2-53);
    actor.style.left=`${Math.round(Math.max(minX,Math.min(maxX,w*x)))}px`;
    actor.style.top=`${Math.round(Math.max(minY,Math.min(maxY,h*y)))}px`;
  }
  function setAct(a) {
    actor.className='actor '+a.action;
    for(const img of actor.querySelectorAll('img')) img.classList.toggle('active',img.dataset.pose===a.pose);
    position(a.x,a.y);
    message.textContent=a.text;
  }
  function advance() {
    clearTimeout(timer);
    if(paused || document.hidden) return;
    const a=acts[step++ % acts.length];
    setAct(a);
    timer=setTimeout(advance,a.time);
  }
  function setPaused(value) {
    paused=value;
    stage.classList.toggle('paused',value);
    toggle.setAttribute('aria-pressed',String(value));
    label.textContent=value?'動きを再開':'動きを止める';
    clearTimeout(timer);
    clearTimeout(sideTimer);
    if(value) {
      setAct({action:'rest',pose:'smile',x:.5,y:.53,text:'ひと休み中。'});
      sideVisible=false;side.hidden=true;side.classList.remove('visible');
    } else { advance(); updateSide(); }
  }
  function sidePosition() {
    clearTimeout(sideTimer);
    if(!sideVisible || paused || document.hidden) return;
    const ys=[.26,.62,.42,.75];
    const x=window.innerWidth-110;
    const y=Math.max(88,Math.min(window.innerHeight-150,window.innerHeight*ys[sideStep++%ys.length]));
    side.classList.remove('idle');
    side.style.transform=`translate(${x}px,${y}px)`;
    sideTimer=setTimeout(()=>{
      side.classList.add('idle');sideTimer=setTimeout(sidePosition,3500);
    },2900);
  }
  function updateSide() {
    const rect=stage.getBoundingClientRect();
    // Only use the empty gutter, never cover the information or the controls.
    const content=document.querySelector('main.shell').getBoundingClientRect();
    const safe=window.innerWidth-content.right>=116;
    const show=!paused&&!reduced.matches&&!document.hidden&&safe&&window.innerHeight>=500&&(rect.bottom<0||rect.top>window.innerHeight);
    if(show && !sideVisible) {
      sideVisible=true;side.hidden=false;
      side.style.transform=`translate(${window.innerWidth-110}px,${Math.max(88,window.innerHeight-155)}px)`;
      requestAnimationFrame(()=>{if(sideVisible){side.classList.add('visible');sidePosition();}});
    } else if(!show && sideVisible) {
      sideVisible=false;side.hidden=true;side.classList.remove('visible');clearTimeout(sideTimer);
    }
  }
  toggle.addEventListener('click',()=>setPaused(!paused));
  actor.addEventListener('click',()=>{
    if(paused) {message.textContent='こんにちは！';return;}
    clearTimeout(timer);
    const a={action:'dance',pose:'smile',x:last.x,y:last.y,text:'遊んでくれてありがとう！'};
    actor.className='actor';void actor.offsetWidth;setAct(a);
    timer=setTimeout(advance,2800);
  });
  new ResizeObserver(()=>{position(last.x,last.y);updateSide();}).observe(stage);
  window.addEventListener('scroll',updateSide,{passive:true});
  window.addEventListener('resize',()=>{position(last.x,last.y);updateSide();if(sideVisible)sidePosition();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);clearTimeout(sideTimer);updateSide();}else if(!paused){advance();updateSide();}});
  reduced.addEventListener('change',e=>setPaused(e.matches));
  position(.5,.53);setPaused(paused);
})();
