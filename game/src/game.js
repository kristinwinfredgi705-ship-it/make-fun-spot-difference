// game.js — Twin Lanterns, a spot-the-difference hunt.
// Two near-identical pictures sit side by side; click either panel where
// they disagree. Finds ring both panels, misses cost time, hints pulse
// around a hiding place, and each of the six scenes hides more than the
// last. Keyboard: arrows move the lens, Enter marks, H hints, R restarts.

import { LEVELS, PANEL_W, PANEL_H, dealDifferences, mulberry32 } from './scenes.js';
import { PALETTES, drawElement, drawShadow } from './paint.js';
import * as sound from './sound.js';

const $ = (id) => document.getElementById(id);
const leftCanvas = $('panel-left');
const rightCanvas = $('panel-right');
const params = new URLSearchParams(location.search);

// Storage can be unavailable (private windows, some file:// setups);
// the game must still play, it just forgets between visits.
const store = {
  get(key, fallback) {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); } catch { /* play on */ }
  },
};

const state = {
  screen: 'title',        // title | play | clear | over
  paused: false,
  levelIndex: 0,
  seed: 7,
  diffs: [],              // {x, y, r, kind, label, found, foundOrder, bornAt}
  rightElements: [],
  found: 0,
  score: 0,
  combo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintAt: null,           // {x, y, until}
  marks: [],              // miss crosses {x, y, side, until}
  sparks: [],             // celebration particles
  timeLeft: 0,
  lastTickSecond: -1,
  lastFrameAt: 0,
  lastFindAt: 0,
  hover: null,            // {x, y, side} mouse magnifier ring
  lens: { x: PANEL_W / 2, y: PANEL_H / 2, side: 'left', visible: false },
  unlocked: Number(store.get('twin-lanterns-unlocked', '1')) || 1,
  best: JSON.parse(store.get('twin-lanterns-best', '{}')),
};

const level = () => LEVELS[state.levelIndex];
const palette = () => PALETTES[level().palette];
const remaining = () => state.diffs.length - state.found;

// ---- dealing a level ----------------------------------------------------
function dealLevel(index, seed) {
  const lv = LEVELS[index];
  const picked = dealDifferences(lv, index, seed, PALETTES[lv.palette]);
  const byIndex = new Map(picked.map((p) => [p.index, p.changed]));
  state.diffs = picked;
  state.rightElements = lv.elements
    .map((e, i) => (byIndex.has(i) ? byIndex.get(i) : e))
    .filter(Boolean);
  state.found = 0;
  state.combo = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintAt = null;
  state.marks = [];
  state.sparks = [];
  state.paused = false;
  state.timeLeft = lv.seconds;
  state.lastTickSecond = -1;
  state.lastFindAt = performance.now();
}

function startLevel(index, seed = state.seed) {
  state.levelIndex = index;
  state.seed = seed;
  dealLevel(index, seed);
  state.screen = 'play';
  syncHud();
  buildLevelButtons();
  showBanner(`${level().name}`, `Find ${state.diffs.length} differences · ${level().sub}`);
}

// ---- painting -----------------------------------------------------------
function paintBackdrop(ctx, lv) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, lv.sky[0]);
  sky.addColorStop(1, lv.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // Distant rooftops and hills, same on both panels.
  ctx.fillStyle = lv.far;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, lv.groundY);
  const rng = mulberry32(state.levelIndex * 31 + 5);
  for (let x = 0; x <= PANEL_W; x += 56) {
    const h = 34 + rng() * 52;
    ctx.lineTo(x, lv.groundY - h);
    ctx.lineTo(x + 28, lv.groundY - h - 16);
    ctx.lineTo(x + 56, lv.groundY - h);
  }
  ctx.lineTo(PANEL_W, lv.groundY);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  // Sky sparkle on the dark scenes, seeded so both panels match exactly.
  if (state.levelIndex === 1 || state.levelIndex === 3) {
    const twinkle = mulberry32(777 + state.levelIndex);
    ctx.fillStyle = 'rgba(255,244,214,0.75)';
    for (let i = 0; i < 46; i++) {
      const x = twinkle() * PANEL_W;
      const y = 12 + twinkle() * (lv.groundY - 90);
      ctx.beginPath(); ctx.arc(x, y, 0.9 + twinkle() * 1.3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = lv.ground;
  ctx.fillRect(0, lv.groundY, PANEL_W, PANEL_H - lv.groundY);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(0, lv.groundY, PANEL_W, 5);
  // A worn stone path wandering through the foreground.
  ctx.fillStyle = 'rgba(255,246,227,0.16)';
  for (let i = 0; i < 9; i++) {
    const x = 36 + i * 62 + Math.sin(i * 1.7 + state.levelIndex) * 12;
    const y = lv.groundY + 34 + (i % 3) * 22;
    ctx.beginPath(); ctx.ellipse(x, y, 24, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Scattered ground speckle, seeded so both panels match exactly.
  const speck = mulberry32(1234 + state.levelIndex);
  ctx.fillStyle = 'rgba(38,32,54,0.14)';
  for (let i = 0; i < 90; i++) {
    const x = speck() * PANEL_W;
    const y = lv.groundY + 10 + speck() * (PANEL_H - lv.groundY - 16);
    ctx.beginPath(); ctx.ellipse(x, y, 3 + speck() * 5, 1.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  // A string of festival bulbs sagging across the top of the frame —
  // scenery, never a difference, identical on both panels.
  ctx.save();
  ctx.strokeStyle = 'rgba(38,32,54,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-6, 14);
  ctx.quadraticCurveTo(PANEL_W / 2, 52, PANEL_W + 6, 14);
  ctx.stroke();
  const bulbColours = ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0'];
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.5) / 13;
    const x = -6 + t * (PANEL_W + 12);
    const y = 14 + 2 * t * (1 - t) * 38 + 5;
    ctx.fillStyle = bulbColours[(i + state.levelIndex) % 4];
    ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.22;
    ctx.beginPath(); ctx.arc(x, y, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function paintPanel(canvas, elements, side, now) {
  const ctx = canvas.getContext('2d');
  const lv = level();
  paintBackdrop(ctx, lv);
  for (const e of elements) if (e.y > lv.groundY - 40) drawShadow(ctx, e);
  for (const e of elements) drawElement(ctx, e, palette());
  // Soft vignette so the picture feels printed, not pasted.
  const shade = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.55, PANEL_W / 2, PANEL_H / 2, PANEL_W * 0.72);
  shade.addColorStop(0, 'rgba(38,32,54,0)');
  shade.addColorStop(1, 'rgba(38,32,54,0.15)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Found rings on both panels, popping in with a springy scale and
  // numbered in the order they were found.
  for (const d of state.diffs) {
    if (!d.found) continue;
    const age = Math.min(1, (now - d.bornAt) / 320);
    const scale = 1 + Math.sin(age * Math.PI) * 0.35 * (1 - age);
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.scale(scale, scale);
    ctx.beginPath(); ctx.arc(0, 0, d.r, 0, Math.PI * 2);
    ctx.lineWidth = 5; ctx.strokeStyle = '#06d6a0'; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, d.r - 4.5, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    if (d.foundOrder) {
      const bx = Math.min(PANEL_W - 13, d.x + d.r * 0.72);
      const by = Math.max(13, d.y - d.r * 0.72);
      ctx.save();
      ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#06d6a0'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(d.foundOrder), bx, by + 0.5);
      ctx.restore();
    }
  }
  // Mouse magnifier: a quiet ring showing where a click will land.
  if (state.hover && state.hover.side === side && state.screen === 'play' && !state.paused) {
    ctx.save();
    ctx.beginPath(); ctx.arc(state.hover.x, state.hover.y, 17, 0, Math.PI * 2);
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(38,32,54,0.55)'; ctx.stroke();
    ctx.beginPath(); ctx.arc(state.hover.x, state.hover.y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(38,32,54,0.55)'; ctx.fill();
    ctx.restore();
  }
  // Hint pulse.
  if (state.hintAt && now < state.hintAt.until) {
    const t = Math.max(0, Math.min(1, (state.hintAt.until - now) / 1600));
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(now / 160));
    ctx.beginPath(); ctx.arc(state.hintAt.x, state.hintAt.y, 46 + (1 - t) * 10, 0, Math.PI * 2);
    ctx.lineWidth = 4; ctx.setLineDash([9, 7]); ctx.strokeStyle = '#ffd166'; ctx.stroke();
    ctx.restore();
  }
  // Miss crosses.
  for (const m of state.marks) {
    if (m.side !== side || now > m.until) continue;
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.strokeStyle = '#ef476f';
    ctx.beginPath();
    ctx.moveTo(-11, -11); ctx.lineTo(11, 11);
    ctx.moveTo(11, -11); ctx.lineTo(-11, 11);
    ctx.stroke();
    ctx.restore();
  }
  // Keyboard lens.
  if (state.lens.visible && state.lens.side === side && state.screen === 'play') {
    ctx.save();
    ctx.beginPath(); ctx.arc(state.lens.x, state.lens.y, 26, 0, Math.PI * 2);
    ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.strokeStyle = '#262036'; ctx.stroke();
    ctx.restore();
  }
  // Sparks.
  for (const s of state.sparks) {
    if (s.side !== side) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - (now - s.bornAt) / 700);
    ctx.fillStyle = s.color;
    ctx.beginPath(); ctx.arc(s.x, s.y, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (state.paused && state.screen === 'play') {
    ctx.save();
    ctx.fillStyle = 'rgba(26,22,38,0.62)';
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    ctx.fillStyle = '#fdf0d5';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Paused — press P to hunt on', PANEL_W / 2, PANEL_H / 2);
    ctx.restore();
  }
}

function frame(now) {
  // Real elapsed time, not frames: a 120 Hz screen must not drain the
  // clock twice as fast, and a backgrounded tab must not drain it at all.
  const dt = state.lastFrameAt ? Math.min(0.1, (now - state.lastFrameAt) / 1000) : 0;
  state.lastFrameAt = now;
  if (state.screen === 'play' && !state.paused) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      sound.playTick();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; gameOver(); }
    syncTimer();
  }
  for (const s of state.sparks) {
    s.x += s.vx; s.y += s.vy; s.vy += 0.12;
  }
  state.sparks = state.sparks.filter((s) => now - s.bornAt < 720);
  paintPanel(leftCanvas, level().elements, 'left', now);
  paintPanel(rightCanvas, state.rightElements, 'right', now);
  requestAnimationFrame(frame);
}

// ---- play ---------------------------------------------------------------
function burst(x, y, side) {
  const colors = ['#06d6a0', '#ffd166', '#ef476f', '#4cc9f0'];
  for (let i = 0; i < 16; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 1 + Math.random() * 2.6;
    state.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2, side, color: colors[i % 4], bornAt: performance.now() });
  }
}

// The nearest difference within its generous circle wins, so a click
// between two close changes credits the one the player meant.
function nearestDiff(x, y, foundWanted) {
  let best = null;
  let bestDist = Infinity;
  for (const d of state.diffs) {
    if (d.found !== foundWanted) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= Math.max(d.r + 10, 42) && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

function guess(x, y, side) {
  if (state.screen !== 'play' || state.paused) return;
  const hit = nearestDiff(x, y, false);
  if (hit) {
    const now = performance.now();
    hit.found = true;
    hit.bornAt = now;
    state.found += 1;
    hit.foundOrder = state.found;
    state.combo += 1;
    // A find hard on the heels of the last one earns a swift bonus.
    const swift = state.found > 1 && now - state.lastFindAt < 8000;
    state.lastFindAt = now;
    const gained = 100 + (state.combo - 1) * 25 + (swift ? 50 : 0);
    state.score += gained;
    sound.playFound(state.combo);
    burst(hit.x, hit.y, 'left');
    burst(hit.x, hit.y, 'right');
    toast(`Found it — the ${hit.kind} ${hit.label}. +${gained}` +
      `${swift ? ' · swift!' : ''}${state.combo > 1 ? ` · combo ×${state.combo}` : ''}` +
      ` · ${remaining()} to find`);
    if (remaining() === 0) levelClear();
  } else if (nearestDiff(x, y, true)) {
    // Clicking a ring you already earned is never a mistake.
    toast('Already ringed — keep hunting.');
  } else {
    state.mistakes += 1;
    state.combo = 0;
    const cost = state.levelIndex < 2 ? 3 : 5;
    state.timeLeft = Math.max(0, state.timeLeft - cost);
    state.marks.push({ x, y, side, until: performance.now() + 650 });
    sound.playMiss();
    toast(`Not there. −${cost} seconds.`);
    if (state.timeLeft <= 0) gameOver();
  }
  syncHud();
}

function useHint() {
  if (state.screen !== 'play' || state.paused || state.hintsLeft <= 0) return;
  const hidden = state.diffs.filter((d) => !d.found);
  if (!hidden.length) return;
  const d = hidden[Math.floor(Math.random() * hidden.length)];
  state.hintsLeft -= 1;
  state.combo = 0;
  state.score = Math.max(0, state.score - 40);
  state.hintAt = { x: d.x, y: d.y, until: performance.now() + 2400 };
  sound.playHint();
  toast('The dashed ring is hiding something… (−40)');
  syncHud();
}

function togglePause() {
  if (state.screen !== 'play') return;
  state.paused = !state.paused;
  $('btn-pause').textContent = state.paused ? 'Resume (P)' : 'Pause (P)';
  if (!state.paused) state.lastFindAt = performance.now();
}

function starsFor() {
  if (state.mistakes === 0 && state.hintsLeft === 3) return 3;
  if (state.mistakes <= 3) return 2;
  return 1;
}

function levelClear() {
  state.screen = 'clear';
  const bonus = Math.ceil(state.timeLeft) * 5;
  state.score += bonus;
  const stars = starsFor();
  const prev = state.best[state.levelIndex] || { score: 0, stars: 0 };
  state.best[state.levelIndex] = { score: Math.max(prev.score, state.score), stars: Math.max(prev.stars, stars) };
  store.set('twin-lanterns-best', JSON.stringify(state.best));
  if (state.levelIndex + 2 > state.unlocked && state.levelIndex + 1 < LEVELS.length) {
    state.unlocked = state.levelIndex + 2;
    store.set('twin-lanterns-unlocked', String(state.unlocked));
  }
  sound.playWin();
  const last = state.levelIndex === LEVELS.length - 1;
  showOverlay({
    title: last ? 'Every lantern lit!' : `${level().name} clear!`,
    stars,
    body: `All ${level().diffs} differences found with ${Math.ceil(state.timeLeft)}s to spare (+${bonus} time bonus). ` +
      `${state.mistakes} miss${state.mistakes === 1 ? '' : 'es'}, ${3 - state.hintsLeft} hint${state.hintsLeft === 2 ? '' : 's'} used. Score ${state.score}.`,
    primary: last ? 'Play again from Harbor Dawn' : `Next: ${LEVELS[state.levelIndex + 1].name}`,
    onPrimary: () => startLevel(last ? 0 : state.levelIndex + 1, state.seed + (last ? 1 : 0)),
  });
  syncHud();
  buildLevelButtons();
}

function gameOver() {
  if (state.screen !== 'play') return;
  state.screen = 'over';
  sound.playLose();
  showOverlay({
    title: 'The lanterns dim…',
    stars: 0,
    body: `Time ran out on ${level().name} with ${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding. ` +
      `You found ${state.found} of ${level().diffs}. The same deal is waiting — or shuffle for a new one.`,
    primary: 'Try this scene again',
    onPrimary: () => startLevel(state.levelIndex),
  });
  syncHud();
}

// ---- HUD and overlays ---------------------------------------------------
function syncHud() {
  $('hud-level').textContent = `Scene ${state.levelIndex + 1} · ${level().name}`;
  $('hud-found').textContent = `${state.found} / ${state.diffs.length} found`;
  const left = $('hud-left');
  left.textContent = `${remaining()} to find`;
  left.classList.remove('hud-pop');
  void left.offsetWidth; // restart the pop animation on every find
  left.classList.add('hud-pop');
  $('hud-combo').textContent = state.combo > 1 ? `Combo ×${state.combo}` : 'Combo —';
  $('hud-score').textContent = `Score ${state.score}`;
  $('btn-pause').textContent = state.paused ? 'Resume (P)' : 'Pause (P)';
  $('btn-hint').textContent = `Hint (${state.hintsLeft})`;
  $('btn-hint').disabled = state.hintsLeft <= 0 || state.screen !== 'play';
  const dots = $('hud-dots');
  dots.innerHTML = '';
  for (const d of state.diffs) {
    const dot = document.createElement('span');
    dot.className = 'dot' + (d.found ? ' dot-found' : '');
    dots.appendChild(dot);
  }
  syncTimer();
}

function syncTimer() {
  const whole = Math.max(0, Math.ceil(state.timeLeft));
  const mm = Math.floor(whole / 60);
  const ss = String(whole % 60).padStart(2, '0');
  const el = $('hud-time');
  el.textContent = `${mm}:${ss}`;
  el.classList.toggle('time-low', whole <= 15 && state.screen === 'play');
  const bar = $('time-bar-fill');
  bar.style.width = `${Math.max(0, Math.min(100, (state.timeLeft / level().seconds) * 100))}%`;
  bar.classList.toggle('time-low', whole <= 15 && state.screen === 'play');
}

let toastTimer = 0;
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('toast-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('toast-show'), 2400);
}

function showBanner(title, sub) {
  $('banner-title').textContent = title;
  $('banner-sub').textContent = sub;
  const banner = $('banner');
  banner.classList.remove('banner-hide');
  banner.classList.add('banner-show');
  setTimeout(() => { banner.classList.add('banner-hide'); banner.classList.remove('banner-show'); }, 2100);
}

function showOverlay({ title, body, stars, primary, onPrimary }) {
  $('overlay-title').textContent = title;
  $('overlay-body').textContent = body;
  $('overlay-stars').textContent = stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '';
  const btn = $('overlay-primary');
  btn.textContent = primary;
  btn.onclick = () => { hideOverlay(); onPrimary(); };
  $('overlay').classList.add('overlay-show');
}
function hideOverlay() { $('overlay').classList.remove('overlay-show'); }

function buildLevelButtons() {
  const wrap = $('level-buttons');
  wrap.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const btn = document.createElement('button');
    const best = state.best[i];
    const locked = i + 1 > state.unlocked;
    btn.className = 'level-btn' + (i === state.levelIndex ? ' level-current' : '');
    btn.disabled = locked;
    btn.innerHTML = `<strong>${i + 1}. ${lv.name}</strong><span>${locked ? 'Locked — clear the scene before' : `${lv.diffs} differences · ${lv.seconds}s${best ? ` · ${'★'.repeat(best.stars)} best ${best.score}` : ''}`}</span>`;
    btn.onclick = () => { hideOverlay(); state.score = 0; startLevel(i); };
    wrap.appendChild(btn);
  });
}

// ---- input --------------------------------------------------------------
function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}
for (const [canvas, side] of [[leftCanvas, 'left'], [rightCanvas, 'right']]) {
  canvas.addEventListener('pointerdown', (event) => {
    const p = panelPoint(canvas, event);
    state.lens.visible = false;
    guess(p.x, p.y, side);
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = panelPoint(canvas, event);
    state.hover = { x: p.x, y: p.y, side };
  });
  canvas.addEventListener('pointerleave', () => { state.hover = null; });
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'p') togglePause();
  else if (key === 'h') useHint();
  else if (key === 'r' && state.screen === 'play') { hideOverlay(); startLevel(state.levelIndex); }
  else if (key >= '1' && key <= '6') {
    const i = Number(key) - 1;
    if (i + 1 <= state.unlocked) { hideOverlay(); state.score = 0; startLevel(i); }
  } else if (key.startsWith('arrow')) {
    event.preventDefault();
    state.lens.visible = true;
    const step = event.shiftKey ? 36 : 14;
    if (key === 'arrowleft') state.lens.x -= step;
    if (key === 'arrowright') state.lens.x += step;
    if (key === 'arrowup') state.lens.y -= step;
    if (key === 'arrowdown') state.lens.y += step;
    // Crossing a panel edge carries the lens into the twin picture.
    if (state.lens.x < 0) {
      if (state.lens.side === 'right') { state.lens.side = 'left'; state.lens.x = PANEL_W + state.lens.x; }
      else state.lens.x = 0;
    }
    if (state.lens.x > PANEL_W) {
      if (state.lens.side === 'left') { state.lens.side = 'right'; state.lens.x -= PANEL_W; }
      else state.lens.x = PANEL_W;
    }
    state.lens.y = Math.max(0, Math.min(PANEL_H, state.lens.y));
  } else if (key === 'tab') {
    event.preventDefault();
    state.lens.visible = true;
    state.lens.side = state.lens.side === 'left' ? 'right' : 'left';
  } else if ((key === 'enter' || key === ' ') && state.lens.visible) {
    event.preventDefault();
    guess(state.lens.x, state.lens.y, state.lens.side);
  }
});

$('btn-hint').onclick = useHint;
$('btn-pause').onclick = togglePause;
$('btn-restart').onclick = () => { hideOverlay(); startLevel(state.levelIndex); };
$('btn-shuffle').onclick = () => { hideOverlay(); startLevel(state.levelIndex, state.seed + 1); };
$('btn-sound').onclick = () => {
  sound.setMuted(!sound.isMuted());
  $('btn-sound').textContent = sound.isMuted() ? 'Sound off' : 'Sound on';
};
$('overlay-shuffle').onclick = () => { hideOverlay(); startLevel(state.levelIndex, state.seed + 1); };
$('overlay-title-btn').onclick = () => { hideOverlay(); showTitle(); };

function showTitle() {
  state.screen = 'title';
  state.levelIndex = 0;
  dealLevel(0, state.seed);
  syncHud();
  buildLevelButtons();
  $('title-card').classList.add('overlay-show');
}
$('btn-start').onclick = () => {
  $('title-card').classList.remove('overlay-show');
  state.score = 0;
  startLevel(0);
};

// ---- screenshot deals ---------------------------------------------------
// ?shot=play / clear / title sets up a fixed, photogenic moment: several
// rings already found, several still hiding, counter mid-hunt.
function applyShot() {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') || 7);
  const lv = Number(params.get('level') || 1);
  state.seed = seed;
  state.unlocked = LEVELS.length; // screenshot deals show the full scene list
  if (shot === 'title') { showTitle(); return true; }
  startLevel(lv, seed);
  $('banner').classList.remove('banner-show');
  const preFound = shot === 'clear' ? state.diffs.length : Math.min(3, state.diffs.length - 3);
  state.diffs.slice(0, preFound).forEach((d, i) => {
    d.found = true;
    d.foundOrder = i + 1;
    d.bornAt = performance.now() - 2000 - i * 100;
  });
  state.found = preFound;
  state.combo = preFound;
  state.score = preFound * 125;
  state.timeLeft = level().seconds * 0.62;
  if (shot === 'hint') {
    const hidden = state.diffs.find((d) => !d.found);
    if (hidden) state.hintAt = { x: hidden.x, y: hidden.y, until: performance.now() + 60000 };
    state.hintsLeft = 2;
  }
  if (shot === 'clear') {
    state.screen = 'play';
    levelClear();
  }
  syncHud();
  buildLevelButtons();
  return true;
}

buildLevelButtons();
if (!applyShot()) showTitle();
requestAnimationFrame(frame);
