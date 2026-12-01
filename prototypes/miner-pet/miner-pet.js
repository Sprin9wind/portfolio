import { createQuestionPanel } from './miner-questions.js?v=2';

const stylesheet = document.createElement('link');
stylesheet.rel = 'stylesheet';
stylesheet.href = new URL('miner-pet.css?v=3', import.meta.url);
await new Promise((resolve,reject) => {
  stylesheet.onload = resolve;
  stylesheet.onerror = reject;
  document.head.append(stylesheet);
});

(() => {
  'use strict';
  if (document.querySelector('.miner-pet')) return;
  const widget = document.createElement('div');
  widget.className = 'miner-widget';
  const pet = document.createElement('button');
  pet.type = 'button';
  pet.className = 'miner-pet';
  pet.setAttribute('aria-label', '포트폴리오 헬퍼에게 질문하기');
  pet.title = '헬퍼에게 질문하기 · 끌어서 자리 옮기기';
  pet.setAttribute('aria-description', '끌거나 방향키를 눌러 헬퍼의 자리를 옮길 수 있습니다.');
  const sheet = document.createElement('img');
  sheet.className = 'miner-strip';
  sheet.alt = '';
  sheet.draggable = false;
  const sprite = new URL('miner-sprites.png', import.meta.url);
  sprite.search = new URL(import.meta.url).search;
  sheet.src = sprite;
  const frameCount = 25;
  sheet.style.setProperty('--miner-frames', frameCount);
  pet.append(sheet);
  const bubble = document.createElement('span');
  bubble.className = 'miner-idle-bubble';
  bubble.setAttribute('aria-hidden', 'true');
  bubble.innerHTML = '<i></i><i></i><i></i>';
  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.className = 'miner-dismiss';
  dismiss.textContent = '×';
  dismiss.title = '헬퍼 숨기기';
  dismiss.setAttribute('aria-label', '헬퍼 숨기기');
  widget.append(pet, bubble, dismiss);
  document.body.append(widget);
  const workingSprite = sheet.cloneNode();
  const questions = createQuestionPanel(pet, workingSprite, setMining);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Millisecond exposures let the upper lid close quickly, pause briefly at
  // contact, then reopen gently. The two blinks have different intervals.
  const idle = [
    [0,0],[550,1],[1000,2],[1570,1],[2040,0],
    [2300,3],[2330,4],[2360,5],[2397,4],[2440,3],[2495,0],
    [3200,1],[3780,2],[4320,1],[4810,0],[5300,1],[5810,2],[6410,1],[6840,0],
    [7140,3],[7170,4],[7200,5],[7232,4],[7273,3],[7325,0],[8050,0]
  ];
  const strike = [
    [0,7],[55,8],[110,9],[160,10],[215,11],[245,12],[306,13],[339,14],
    [363,15],[388,16],[450,17],[478,18],[525,19],[584,20],[660,21],
    [738,22],[870,23],[948,24],[995,0],[1020,0]
  ];
  const tile = index => 'translateX(' + (-100 * index / frameCount) + '%)';
  let animation;
  let workingAnimation;
  let answering = false;
  let resetTimer;

  function animateStrip(target, timeline, iterations) {
    const duration = timeline.at(-1)[0];
    return target.animate(timeline.map(([time, index]) => ({
      offset: time/duration, transform: tile(index), easing: 'steps(1, end)'
    })), {duration, iterations});
  }
  function setMining(active) {
    if (answering === active) return;
    answering = active;
    workingAnimation?.cancel();
    workingAnimation = undefined;
    if (active) {
      workingSprite.style.transform = tile(22);
      if (!reduced.matches) workingAnimation = animateStrip(workingSprite, strike, Infinity);
    }
    if (pet.dataset.state !== 'drag') play('idle');
  }
  function play(state) {
    animation?.cancel();
    clearTimeout(resetTimer);
    animation = undefined;
    if (widget.hidden) return;
    if (answering && state !== 'drag') state = 'working';
    pet.dataset.state = state;
    const still = state === 'drag' ? 6 : reduced.matches && state !== 'idle' ? 22 : 0;
    sheet.style.transform = tile(still);
    if (state === 'drag') return;
    if (reduced.matches) {
      if (state === 'mine') resetTimer = setTimeout(() => play('idle'), 650);
      return;
    }
    const isIdle = state === 'idle';
    animation = animateStrip(sheet, isIdle ? idle : strike, state === 'mine' ? 1 : Infinity);
    if (document.hidden) animation.pause();
    if (state === 'mine') animation.onfinish = () => play('idle');
  }

  const storageKey = 'portfolio-preview-miner-position-v1';
  const clamp = (x,min,max) => Math.min(Math.max(x,min),max);
  const margin = 8;
  let position = null;
  let gesture = null;
  let skipClick = false;
  function limits() {
    return {
      width: Math.max(0, document.documentElement.clientWidth - pet.offsetWidth - margin * 2),
      height: Math.max(0, innerHeight - pet.offsetHeight - margin * 2)
    };
  }
  function place(x,y) {
    const {width,height} = limits();
    const left = Math.round(clamp(x,margin,margin+width));
    const top = Math.round(clamp(y,margin,margin+height));
    widget.style.setProperty('--pet-x', left+'px');
    widget.style.setProperty('--pet-y', top+'px');
    // Beside the helmet when there is no space above it at the top edge.
    widget.dataset.bubblePlacement = top >= 38 ? 'above' : left < margin + width/2 ? 'right' : 'left';
    widget.classList.add('is-placed');
    position = [width ? (left-margin)/width : 0, height ? (top-margin)/height : 0];
    questions.reposition();
  }
  function fit() {
    if (!position || widget.hidden) return;
    const {width,height} = limits();
    place(margin+width*position[0],margin+height*position[1]);
  }
  function save() {
    try { localStorage.setItem(storageKey,JSON.stringify(position)); } catch {}
  }
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved) && saved.length === 2 &&
        saved.every(value => Number.isFinite(value) && value >= 0 && value <= 1)) position = saved;
  } catch {}
  const hiddenKey = 'portfolio-helper-hidden';
  try { widget.hidden = sessionStorage.getItem(hiddenKey) === '1'; } catch {}
  function showWidget(visible) {
    widget.hidden = !visible;
    try {
      if (visible) sessionStorage.removeItem(hiddenKey);
      else sessionStorage.setItem(hiddenKey, '1');
    } catch {}
    fit();
    play('idle');
  }
  dismiss.addEventListener('click', () => {
    questions.close(false);
    showWidget(false);
    (document.querySelector('.helper-entry') || document.querySelector('.nav a, .nav button'))?.focus({preventScroll:true});
  });
  document.addEventListener('click', event => {
    const opener = event.target.closest?.('.helper-entry');
    if (!opener) return;
    if (widget.hidden) showWidget(true);
    play('mine');
    questions.toggle(opener);
  });
  fit();
  addEventListener('resize', fit);
  pet.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || gesture) return;
    skipClick = false;
    const rect = pet.getBoundingClientRect();
    gesture = {id:e.pointerId, x:e.clientX, y:e.clientY, dx:e.clientX-rect.left, dy:e.clientY-rect.top, moved:false};
    pet.setPointerCapture(e.pointerId);
  });
  function move(e) {
    if (!gesture || gesture.id !== e.pointerId) return;
    if (!gesture.moved) {
      if (Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<6) return;
      gesture.moved = true;
      play('drag');
    }
    place(e.clientX-gesture.dx,e.clientY-gesture.dy);
  }
  function release(e) {
    if (!gesture || gesture.id !== e.pointerId) return;
    if (e.type === 'pointerup') move(e);
    skipClick = gesture.moved || e.type !== 'pointerup';
    if (gesture.moved) { save(); play('idle'); }
    gesture = null;
  }
  pet.addEventListener('pointermove', move);
  pet.addEventListener('pointerup', release);
  pet.addEventListener('pointercancel', release);
  pet.addEventListener('lostpointercapture', release);
  pet.addEventListener('click', e => {
    if (!skipClick || e.detail === 0) {
      if (pet.dataset.state !== 'mine') play('mine');
      questions.toggle();
    }
    skipClick = false;
  });
  pet.addEventListener('keydown', e => {
    const shifts = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]};
    if (!Object.hasOwn(shifts,e.key) || gesture) return;
    e.preventDefault(); e.stopPropagation();
    const rect = pet.getBoundingClientRect(), step = e.shiftKey ? 32 : 12;
    const [dx,dy] = shifts[e.key];
    place(rect.left+dx*step,rect.top+dy*step);
    save();
  });
  reduced.addEventListener('change', () => {
    if (answering) { setMining(false); setMining(true); }
    else play(gesture?.moved ? 'drag' : 'idle');
  });
  document.addEventListener('visibilitychange', () => {
    for (const current of [animation, workingAnimation]) {
      if (document.hidden) current?.pause();
      else if (current?.playState === 'paused') current.play();
    }
  });
  play('idle');
})();
