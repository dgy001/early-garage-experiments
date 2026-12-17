import './style.css';

const TAU = Math.PI * 2;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const smooth = (t) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

const entry = document.querySelector('#entry');
const entryForm = document.querySelector('#entry-form');
const inputShell = document.querySelector('#input-shell');
const input = document.querySelector('#thought-input');
const sendButton = document.querySelector('.send-button');
const world = document.querySelector('#world');
const canvas = document.querySelector('#world-canvas');
const ctx = canvas.getContext('2d');
const veil = document.querySelector('#world-veil');
const rootThought = document.querySelector('#root-thought');
const rootText = document.querySelector('#root-text');
const roundQuestion = document.querySelector('#round-question');
const roundKicker = document.querySelector('#round-kicker');
const roundPrompt = document.querySelector('#round-prompt');
const stepNumber = document.querySelector('#step-number');
const branchButtons = [...document.querySelectorAll('.branch-hit')];
const resolution = document.querySelector('#resolution');
const resolutionText = document.querySelector('#resolution-text');
const resolutionDirection = document.querySelector('#resolution-direction');
const restart = document.querySelector('#restart');

const journey = [
  {
    kicker: '先辨认你的真实反应',
    prompt: '当你说“不对”时，你最先在拒绝什么？',
    options: [
      '它没有让我产生靠近的欲望',
      '它看起来成立，却完全不像我',
      '它有很多内容，但没有真正的核心',
    ],
  },
  {
    kicker: '再守住不能失去的东西',
    prompt: '如果只能守住一件事，什么绝不能被牺牲？',
    options: [
      '进入那个世界时的真实感',
      '每一步发生的因果和连续性',
      '最后能带走一个明确判断',
    ],
  },
  {
    kicker: '最后让方向自己出现',
    prompt: '什么出现时，你会立刻知道：对，就是这个方向？',
    options: [
      '我不再需要别人解释它为什么好',
      '前一步自然地逼出了下一步',
      '我终于知道接下来具体要做什么',
    ],
  },
];

const numerals = ['一', '二', '三'];
const state = {
  stage: 'entry',
  width: 0,
  height: 0,
  dpr: 1,
  round: 0,
  current: { x: 0, y: 0 },
  camera: { x: 0, y: 0 },
  anchorY: 0.5,
  candidates: [],
  history: [],
  answers: [],
  hovered: -1,
  pointer: { x: 0, y: 0, nx: 0, ny: 0 },
  enteredAt: 0,
  sceneAlpha: 0,
  travel: null,
};

function resizeCanvas() {
  state.width = window.innerWidth;
  state.height = window.innerHeight;
  state.dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(state.width * state.dpr);
  canvas.height = Math.round(state.height * state.dpr);
  canvas.style.width = `${state.width}px`;
  canvas.style.height = `${state.height}px`;
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
}

function worldScale() {
  return {
    x: clamp(state.width * 0.225, 185, 310),
    y: clamp(state.height * 0.255, 164, 248),
  };
}

function toScreen(point) {
  const scale = worldScale();
  return {
    x: state.width * 0.5 + (point.x - state.camera.x) * scale.x,
    y: state.height * state.anchorY + (point.y - state.camera.y) * scale.y,
  };
}

function bezierPoint(route, t) {
  const start = toScreen(route.start);
  const end = toScreen(route.end);
  const scale = worldScale();
  const bend = (end.x - start.x) * 0.13;
  const c1 = { x: start.x + bend, y: start.y - scale.y * 0.42 };
  const c2 = { x: end.x - bend * 0.55, y: end.y + scale.y * 0.3 };
  const q = 1 - t;
  return {
    x: q * q * q * start.x + 3 * q * q * t * c1.x + 3 * q * t * t * c2.x + t * t * t * end.x,
    y: q * q * q * start.y + 3 * q * q * t * c1.y + 3 * q * t * t * c2.y + t * t * t * end.y,
  };
}

function pathPartial(route, amount) {
  const steps = Math.max(3, Math.round(42 * amount));
  ctx.beginPath();
  for (let index = 0; index <= steps; index += 1) {
    const point = bezierPoint(route, (index / steps) * amount);
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  }
}

function plane(points, fill) {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawBackground(now) {
  const w = state.width;
  const h = state.height;
  const t = now * 0.00006;
  const px = state.pointer.nx;
  const py = state.pointer.ny;
  const cx = state.camera.x;
  const cy = state.camera.y;

  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, '#0a0b0b');
  base.addColorStop(0.5, '#151717');
  base.addColorStop(1, '#090a0a');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(px * -8 - cx * 8, py * -5 + cy * 3);
  plane([
    [-w * 0.1, -h * 0.08], [w * 0.3, -h * 0.08], [w * 0.44, h * 0.27],
    [w * 0.25, h * 0.37], [-w * 0.1, h * 0.29],
  ], '#272928');
  plane([
    [w * 0.67, -h * 0.08], [w * 1.1, -h * 0.08], [w * 1.1, h * 0.42],
    [w * 0.89, h * 0.34], [w * 0.76, h * 0.17],
  ], '#1f2120');
  plane([
    [w * 0.8, -h * 0.08], [w * 1.1, -h * 0.08], [w * 1.1, h * 0.5],
    [w * 0.92, h * 0.39], [w * 0.84, h * 0.18],
  ], '#080909');
  ctx.restore();

  ctx.save();
  ctx.translate(px * 13 - cx * 18 + Math.sin(t) * 3, py * 8 + cy * 7);
  plane([
    [-w * 0.08, h * 0.57], [w * 0.17, h * 0.43], [w * 0.38, h * 0.46],
    [w * 0.56, h * 0.6], [w * 0.72, h * 0.53], [w * 0.88, h * 0.39],
    [w * 1.08, h * 0.35], [w * 1.08, h * 0.73], [-w * 0.08, h * 0.76],
  ], '#303332');
  plane([
    [-w * 0.08, h * 0.65], [w * 0.2, h * 0.52], [w * 0.39, h * 0.57],
    [w * 0.57, h * 0.69], [w * 0.75, h * 0.61], [w * 0.92, h * 0.48],
    [w * 1.08, h * 0.46], [w * 1.08, h * 0.82], [-w * 0.08, h * 0.82],
  ], '#1d1f1e');
  ctx.restore();

  ctx.save();
  ctx.translate(px * -18 - cx * 30, py * -10 + cy * 12);
  plane([
    [-w * 0.1, h * 0.78], [w * 0.14, h * 0.67], [w * 0.32, h * 0.71],
    [w * 0.5, h * 0.84], [w * 0.67, h * 0.75], [w * 0.85, h * 0.67],
    [w * 1.1, h * 0.74], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1],
  ], '#101212');
  plane([
    [w * 0.56, h * 1.08], [w * 0.72, h * 0.76], [w * 0.88, h * 0.69],
    [w * 1.08, h * 0.76], [w * 1.08, h * 1.08],
  ], '#080909');
  ctx.restore();

  const haze = ctx.createLinearGradient(0, h * 0.24, 0, h * 0.7);
  haze.addColorStop(0, 'rgba(203,205,199,0)');
  haze.addColorStop(0.55, 'rgba(203,205,199,0.035)');
  haze.addColorStop(1, 'rgba(203,205,199,0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, h * 0.2, w, h * 0.58);

  const vignette = ctx.createRadialGradient(w * 0.5, h * 0.48, h * 0.08, w * 0.5, h * 0.48, Math.max(w, h) * 0.72);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,.58)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
}

function drawNode(point, active = false, alpha = 1) {
  const p = toScreen(point);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = active ? '#c6a568' : 'rgba(224,225,219,.75)';
  ctx.lineWidth = active ? 1.4 : 1;
  ctx.beginPath();
  ctx.arc(p.x, p.y, active ? 4.2 : 2.8, 0, TAU);
  ctx.stroke();
  if (active) {
    const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 34);
    glow.addColorStop(0, 'rgba(213,178,107,.24)');
    glow.addColorStop(1, 'rgba(213,178,107,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 34, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawHistory(now) {
  state.history.forEach((route, index) => {
    ctx.save();
    ctx.globalAlpha = clamp(0.92 - (state.history.length - index - 1) * 0.13, 0.48, 0.92);
    ctx.strokeStyle = '#b79657';
    ctx.lineWidth = 1.45;
    pathPartial(route, 1);
    ctx.stroke();

    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = 'rgba(224,192,122,.13)';
    ctx.lineWidth = 9;
    pathPartial(route, 1);
    ctx.stroke();
    ctx.restore();

    if (route.selectedAt && now - route.selectedAt < 1500) {
      const t = ease((now - route.selectedAt) / 1100);
      const p = bezierPoint(route, t);
      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 24);
      glow.addColorStop(0, 'rgba(255,224,154,.76)');
      glow.addColorStop(0.3, 'rgba(212,170,91,.34)');
      glow.addColorStop(1, 'rgba(212,170,91,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 24, 0, TAU);
      ctx.fill();
    }
  });
}

function drawFrame(candidate, progress, alpha, hovered) {
  const end = toScreen(candidate.end);
  const pull = hovered ? 7 : 0;
  const width = state.width < 820 ? 160 : clamp(state.width * 0.18, 196, 258);
  const height = state.width < 820 ? 74 : 76;
  const x = end.x - width / 2;
  const y = end.y - height / 2 - 8 - pull;
  const slant = 8;
  const corners = [
    { x: x + slant, y }, { x: x + width, y },
    { x: x + width - slant, y: y + height }, { x, y: y + height },
  ];
  const perimeter = [
    [corners[0], corners[1]], [corners[1], corners[2]],
    [corners[2], corners[3]], [corners[3], corners[0]],
  ];

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = hovered ? 'rgba(235,236,230,.065)' : 'rgba(7,8,8,.18)';
  ctx.beginPath();
  corners.forEach((p, index) => index ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = hovered ? 'rgba(238,239,233,.9)' : 'rgba(218,220,214,.53)';
  ctx.lineWidth = hovered ? 1.2 : 0.85;
  let remaining = progress * 4;
  perimeter.forEach(([a, b]) => {
    if (remaining <= 0) return;
    const segment = Math.min(1, remaining);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(mix(a.x, b.x, segment), mix(a.y, b.y, segment));
    ctx.stroke();
    remaining -= 1;
  });

  const textAlpha = smooth((progress - 0.56) / 0.44);
  if (textAlpha > 0) {
    ctx.globalAlpha = alpha * textAlpha;
    ctx.fillStyle = hovered ? '#f1f1ec' : '#d6d7d1';
    ctx.font = `${state.width < 720 ? 13 : 14}px "PingFang SC", "Hiragino Sans GB", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawWrapped(candidate.label, end.x, y + height / 2, width - 42, state.width < 720 ? 20 : 22);
  }
  ctx.restore();

  candidate.bounds = { x, y: y - 12, width, height: height + 24 };
}

function drawWrapped(text, x, centerY, maxWidth, lineHeight) {
  const lines = [];
  let line = '';
  [...text].forEach((character) => {
    const test = line + character;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = character;
    } else line = test;
  });
  if (line) lines.push(line);
  const top = centerY - ((lines.length - 1) * lineHeight) / 2;
  lines.slice(0, 2).forEach((value, index) => ctx.fillText(value, x, top + index * lineHeight));
}

function drawCandidates(now) {
  state.candidates.forEach((candidate, index) => {
    const elapsed = now - candidate.bornAt - index * 80;
    const lineProgress = smooth(elapsed / (reducedMotion ? 1 : 700));
    const frameProgress = smooth((elapsed - (reducedMotion ? 0 : 430)) / (reducedMotion ? 1 : 620));
    const selecting = state.stage === 'travelling';
    const chosen = candidate.selected;
    const alpha = selecting ? (chosen ? 1 : smooth(1 - (now - state.travel.startedAt) / 430) * 0.5) : 1;
    const hover = state.hovered === index && state.stage === 'choosing';

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = chosen ? '#bd9a58' : hover ? 'rgba(242,243,237,.96)' : 'rgba(222,224,218,.72)';
    ctx.lineWidth = chosen ? 1.55 : hover ? 1.2 : 0.82;
    pathPartial(candidate, lineProgress);
    ctx.stroke();

    if (chosen) {
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = 'rgba(216,176,97,.17)';
      ctx.lineWidth = 10;
      pathPartial(candidate, lineProgress);
      ctx.stroke();
    }
    ctx.restore();

    if (lineProgress > 0.94) drawFrame(candidate, frameProgress, alpha, hover);
  });
}

function drawScene(now) {
  ctx.clearRect(0, 0, state.width, state.height);
  drawBackground(now);
  drawHistory(now);
  if (state.stage !== 'entry') drawNode(state.current, state.history.length > 0, 0.9);
  drawCandidates(now);
  updateBranchHitZones();
  requestAnimationFrame(drawScene);
}

function candidateOffsets() {
  if (state.width < 820) return [-0.94, 0, 0.94];
  return [-0.92, 0, 0.92];
}

function spawnRound() {
  const round = journey[state.round];
  if (!round) return resolveJourney();

  roundKicker.textContent = round.kicker;
  roundPrompt.textContent = round.prompt;
  stepNumber.textContent = numerals[state.round];
  roundQuestion.classList.remove('is-visible');
  branchButtons.forEach((button, index) => {
    button.textContent = round.options[index];
    button.setAttribute('aria-label', round.options[index]);
    button.disabled = true;
  });

  const bornAt = performance.now() + (reducedMotion ? 0 : 170);
  const offsets = candidateOffsets();
  state.candidates = round.options.map((label, index) => ({
    start: { ...state.current },
    end: {
      x: state.current.x + offsets[index],
      y: state.current.y - ([0.76, 0.9, 0.74][index]),
    },
    label,
    bornAt,
    selected: false,
    bounds: null,
  }));
  state.stage = 'growing';

  requestAnimationFrame(() => roundQuestion.classList.add('is-visible'));
  window.setTimeout(() => {
    if (state.stage !== 'growing') return;
    state.stage = 'choosing';
    branchButtons.forEach((button) => { button.disabled = false; });
  }, reducedMotion ? 30 : 1250);
}

function updateBranchHitZones() {
  branchButtons.forEach((button, index) => {
    const bounds = state.candidates[index]?.bounds;
    if (!bounds || !['growing', 'choosing'].includes(state.stage)) {
      button.style.display = 'none';
      return;
    }
    button.style.display = 'block';
    button.style.left = `${bounds.x}px`;
    button.style.top = `${bounds.y}px`;
    button.style.width = `${bounds.width}px`;
    button.style.height = `${bounds.height}px`;
  });
}

function selectBranch(index) {
  if (state.stage !== 'choosing') return;
  const candidate = state.candidates[index];
  if (!candidate) return;
  state.stage = 'travelling';
  state.hovered = -1;
  candidate.selected = true;
  candidate.selectedAt = performance.now();
  state.answers.push(candidate.label);
  state.history.push({
    start: { ...candidate.start },
    end: { ...candidate.end },
    selectedAt: candidate.selectedAt,
  });
  state.travel = {
    startedAt: candidate.selectedAt,
    duration: reducedMotion ? 40 : 1180,
    from: { ...state.camera },
    to: { ...candidate.end },
    fromAnchor: state.anchorY,
    toAnchor: 0.66,
  };

  branchButtons.forEach((button) => { button.disabled = true; });
  roundQuestion.classList.remove('is-visible');
  rootThought.classList.remove('is-visible');
  animateTravel();
}

function animateTravel() {
  if (!state.travel) return;
  const now = performance.now();
  const raw = clamp((now - state.travel.startedAt) / state.travel.duration, 0, 1);
  const t = ease(raw);
  state.camera.x = mix(state.travel.from.x, state.travel.to.x, t);
  state.camera.y = mix(state.travel.from.y, state.travel.to.y, t);
  state.anchorY = mix(state.travel.fromAnchor, state.travel.toAnchor, t);
  if (raw < 1) {
    requestAnimationFrame(animateTravel);
    return;
  }

  state.current = { ...state.travel.to };
  state.camera = { ...state.travel.to };
  state.travel = null;
  state.candidates = [];
  state.round += 1;
  window.setTimeout(spawnRound, reducedMotion ? 20 : 240);
}

function resolveJourney() {
  state.stage = 'resolved';
  state.candidates = [];
  branchButtons.forEach((button) => { button.style.display = 'none'; });
  document.querySelector('.world-index').classList.add('is-complete');

  const [rejection, essential, proof] = state.answers;
  resolutionText.textContent = `你不是在寻找更多方案。你在拒绝“${rejection}”，真正不能失去的是“${essential}”。`;
  resolutionDirection.textContent = `接下来只守住这一条：${proof}。`;
  window.setTimeout(() => {
    resolution.classList.add('is-visible');
    restart.classList.add('is-visible');
  }, reducedMotion ? 30 : 520);
}

function enterWorld() {
  if (state.stage !== 'entry') return;
  const thought = input.value.trim() || '我知道它不对，但还说不清哪里。';
  const rect = inputShell.getBoundingClientRect();
  state.stage = 'entering';
  state.enteredAt = performance.now();
  state.anchorY = (rect.top + rect.height / 2) / window.innerHeight;
  rootText.textContent = thought;

  entry.classList.add('is-leaving');
  world.classList.add('is-visible');
  world.removeAttribute('aria-hidden');
  world.style.clipPath = `inset(${rect.top}px ${window.innerWidth - rect.right}px ${window.innerHeight - rect.bottom}px ${rect.left}px round 3px)`;

  rootThought.style.left = `${rect.left}px`;
  rootThought.style.top = `${rect.top}px`;
  rootThought.style.width = `${rect.width}px`;
  rootThought.style.height = `${rect.height}px`;
  rootThought.classList.add('is-visible');

  const duration = reducedMotion ? 40 : 1240;
  world.animate([
    { clipPath: world.style.clipPath },
    { clipPath: 'inset(0px 0px 0px 0px round 0px)' },
  ], {
    duration,
    easing: 'cubic-bezier(.72, 0, .18, 1)',
    fill: 'forwards',
  });
  veil.animate([
    { opacity: 1, offset: 0 },
    { opacity: 1, offset: 0.16 },
    { opacity: 0, offset: 1 },
  ], {
    duration: reducedMotion ? 40 : 1380,
    easing: 'cubic-bezier(.45, 0, .15, 1)',
    fill: 'forwards',
  });
  inputShell.animate([
    { background: '#e8e8e4', borderColor: 'rgba(35,35,33,.07)', boxShadow: '0 18px 58px rgba(32,28,31,.05)' },
    { background: '#e8e8e4', borderColor: 'rgba(35,35,33,.04)', offset: 0.2 },
    { background: 'rgba(232,232,228,0)', borderColor: 'rgba(225,226,219,.16)', boxShadow: 'none' },
  ], { duration, easing: 'cubic-bezier(.45, 0, .15, 1)', fill: 'forwards' });
  input.animate([
    { color: '#302f2c', opacity: 1 },
    { color: '#302f2c', opacity: 1, offset: 0.3 },
    { color: '#dedfd9', opacity: 1, offset: 0.68 },
    { color: '#dedfd9', opacity: 0 },
  ], { duration: reducedMotion ? 40 : 1500, easing: 'ease', fill: 'forwards' });
  rootThought.animate([
    { color: '#302f2c' },
    { color: '#302f2c', offset: 0.3 },
    { color: '#dedfd9', offset: 0.7 },
    { color: '#dedfd9' },
  ], { duration: reducedMotion ? 40 : 1380, easing: 'ease', fill: 'forwards' });
  sendButton.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: reducedMotion ? 20 : 420,
    easing: 'ease',
    fill: 'forwards',
  });

  window.setTimeout(() => {
    inputShell.style.visibility = 'hidden';
    entry.style.display = 'none';
    state.stage = 'world';
    spawnRound();
  }, reducedMotion ? 60 : 1480);
}

entryForm.addEventListener('submit', (event) => {
  event.preventDefault();
  enterWorld();
});

branchButtons.forEach((button, index) => {
  button.addEventListener('pointerenter', () => {
    if (state.stage === 'choosing') state.hovered = index;
  });
  button.addEventListener('pointerleave', () => {
    if (state.hovered === index) state.hovered = -1;
  });
  button.addEventListener('focus', () => { state.hovered = index; });
  button.addEventListener('blur', () => { state.hovered = -1; });
  button.addEventListener('click', () => selectBranch(index));
});

world.addEventListener('pointermove', (event) => {
  state.pointer.x = event.clientX;
  state.pointer.y = event.clientY;
  state.pointer.nx = event.clientX / state.width - 0.5;
  state.pointer.ny = event.clientY / state.height - 0.5;
});

world.addEventListener('pointerleave', () => {
  state.pointer.nx = 0;
  state.pointer.ny = 0;
});

restart.addEventListener('click', () => window.location.reload());
window.addEventListener('resize', resizeCanvas);

resizeCanvas();
requestAnimationFrame(drawScene);
