// Twin Lanterns — a spot-the-difference hunt across three painted scenes.
// Click a difference in either picture (or steer the crosshair with the arrow
// keys and press Enter). Find them all before the lanterns burn down.
import { PANEL_H, PANEL_W, SCENES } from './scenes.js';
import { circle, glow, line, roundRect, star } from './art.js';
import {
  isMuted, playClick, playFound, playHint, playLose, playTick, playWin, playWrong, toggleMute,
} from './audio.js';

const W = 1280, H = 720;
const PANEL_Y = 104;
const PANEL_X = [28, 656];
const MODES = [
  { id: 'relaxed', name: 'Relaxed', timeScale: 0, hints: 5, wrongPenalty: 0, scoreScale: 1 },
  { id: 'classic', name: 'Classic', timeScale: 1, hints: 3, wrongPenalty: 5, scoreScale: 1 },
  { id: 'blitz', name: 'Blitz', timeScale: 0.55, hints: 1, wrongPenalty: 10, scoreScale: 2 },
];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = W; canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const game = {
  level: 0, mode: 1, state: 'playing', // playing | paused | won | lost | campaign
  found: new Set(), score: 0, mistakes: 0, hintsLeft: 3, combo: 0, comboAt: 0,
  timeLeft: 0, elapsed: 0, lastTickSecond: -1,
  mouse: { x: -99, y: -99, panel: -1 },
  cross: { x: PANEL_W / 2, y: PANEL_H / 2, panel: 0, active: false },
  marks: [], particles: [], hint: null, toast: '', toastUntil: 0,
  startedAt: performance.now(), best: loadBest(),
};

function loadBest() {
  try { return Number(localStorage.getItem('twin-lanterns-best') || 0); } catch { return 0; }
}
function saveBest() {
  try { localStorage.setItem('twin-lanterns-best', String(game.best)); } catch { /* private mode */ }
}

function scene() { return SCENES[game.level]; }
function mode() { return MODES[game.mode]; }
function remaining() { return scene().diffs.length - game.found.size; }

function announce(text) { statusEl.textContent = text; }
function toast(text, seconds = 2.6) {
  game.toast = text;
  game.toastUntil = performance.now() + seconds * 1000;
}

function startLevel(level, keepScore = true) {
  game.level = Math.max(0, Math.min(SCENES.length - 1, level));
  game.state = 'playing';
  game.found = new Set();
  game.mistakes = 0;
  game.combo = 0;
  game.hintsLeft = mode().hints;
  game.elapsed = 0;
  game.lastTickSecond = -1;
  game.marks = []; game.particles = []; game.hint = null;
  game.timeLeft = mode().timeScale === 0 ? 0 : Math.round(scene().seconds * mode().timeScale);
  if (!keepScore) game.score = 0;
  announce(`${scene().name}. Find ${scene().diffs.length} differences.`);
  toast(`${scene().place} — find ${scene().diffs.length} differences!`, 3.2);
}

function burst(x, y, color = '#ffd23f') {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 40 + Math.random() * 130;
    game.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 36,
      born: performance.now(), life: 620 + Math.random() * 420, color,
    });
  }
}

function tryMark(panel, lx, ly) {
  if (game.state !== 'playing') return;
  const diffs = scene().diffs;
  let hit = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (game.found.has(i)) return;
    const dist = Math.hypot(lx - d.x, ly - d.y);
    if (dist <= Math.max(d.r, 30) && dist < bestDist) { hit = i; bestDist = dist; }
  });
  const px = PANEL_X[panel] + lx, py = PANEL_Y + ly;
  if (hit >= 0) {
    const now = performance.now();
    game.combo = now - game.comboAt < 9000 ? game.combo + 1 : 0;
    game.comboAt = now;
    game.found.add(hit);
    const gained = Math.round((100 + game.combo * 25) * mode().scoreScale);
    game.score += gained;
    game.marks.push({ x: px, y: py, kind: 'found', born: now, label: `+${gained}` });
    burst(px, py);
    burst(PANEL_X[1 - panel] + diffs[hit].x, PANEL_Y + diffs[hit].y, '#7bf1d3');
    playFound(game.combo);
    toast(diffs[hit].label + (remaining() ? ` — ${remaining()} to go` : ''));
    announce(`Found: ${diffs[hit].label}. ${remaining()} remaining.`);
    if (game.hint && game.hint.index === hit) game.hint = null;
    if (remaining() === 0) winLevel();
  } else {
    game.mistakes += 1;
    game.combo = 0;
    game.score = Math.max(0, game.score - 25);
    if (mode().wrongPenalty) game.timeLeft = Math.max(0, game.timeLeft - mode().wrongPenalty);
    game.marks.push({ x: px, y: py, kind: 'wrong', born: performance.now(), label: mode().wrongPenalty ? `-${mode().wrongPenalty}s` : '-25' });
    playWrong();
    toast(mode().wrongPenalty ? `Not there — minus ${mode().wrongPenalty} seconds` : 'Not there — keep looking');
    announce('That spot is the same in both pictures.');
    if (mode().timeScale && game.timeLeft <= 0) loseLevel();
  }
}

function useHint() {
  if (game.state !== 'playing') return;
  if (game.hintsLeft <= 0) { toast('No hints left — trust your eyes'); playWrong(); return; }
  const open = scene().diffs.map((d, i) => i).filter((i) => !game.found.has(i));
  if (!open.length) return;
  const index = open[Math.floor(Math.random() * open.length)];
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 40);
  game.hint = { index, until: performance.now() + 2200 };
  playHint();
  toast('A lantern glows near one difference…');
  announce('Hint shown on both pictures.');
}

function winLevel() {
  const timeBonus = mode().timeScale ? Math.round(game.timeLeft) * 5 : 0;
  const cleanBonus = game.mistakes === 0 ? 250 : 0;
  game.score += timeBonus + cleanBonus;
  game.state = game.level === SCENES.length - 1 ? 'campaign' : 'won';
  if (game.score > game.best) { game.best = game.score; saveBest(); }
  playWin();
  for (let i = 0; i < 5; i++) burst(220 + i * 210, 220 + (i % 2) * 130, ['#ffd23f', '#ff8fab', '#7bf1d3'][i % 3]);
  announce(`${scene().name} complete. Score ${game.score}.`);
}

function loseLevel() {
  game.state = 'lost';
  playLose();
  announce(`Time up. ${remaining()} differences were still hidden.`);
}

function starsForLevel() {
  if (game.mistakes === 0 && game.hintsLeft === mode().hints) return 3;
  if (game.mistakes <= 3) return 2;
  return 1;
}

// ---------- drawing ----------
function text(str, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}

function pill(x, y, w, h, fill, stroke) {
  roundRect(ctx, x, y, w, h, h / 2, fill);
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke(); }
}

const BUTTONS = [
  { id: 'hint', label: () => `Hint (H) · ${game.hintsLeft}`, x: 28, y: 640, w: 168, h: 46 },
  { id: 'pause', label: () => (game.state === 'paused' ? 'Resume (P)' : 'Pause (P)'), x: 210, y: 640, w: 150, h: 46 },
  { id: 'restart', label: () => 'Restart (R)', x: 374, y: 640, w: 150, h: 46 },
  { id: 'mode', label: () => `Mode: ${mode().name} (1-3)`, x: 756, y: 640, w: 224, h: 46 },
  { id: 'sound', label: () => (isMuted() ? 'Sound: off (M)' : 'Sound: on (M)'), x: 994, y: 640, w: 258, h: 46 },
];

function drawBackground(now) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1d1838'); g.addColorStop(0.6, '#2a2148'); g.addColorStop(1, '#17122e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % H;
    const tw = 0.35 + 0.3 * Math.sin(now / 700 + i * 1.7);
    circle(ctx, x, y, i % 9 === 0 ? 2 : 1.2, `rgba(255,240,200,${tw})`);
  }
}

function drawHud(now) {
  text('TWIN LANTERNS', 30, 34, 30, '#ffe9a8');
  text('spot the difference', 32, 62, 16, '#c9bdf0', 'left', 600);
  text(scene().name, 32, 86, 15, '#8fd8d2', 'left', 700);

  // The counter the whole game turns on: big, centred, impossible to miss.
  pill(424, 14, 416, 76, 'rgba(255,210,63,0.13)', '#ffd23f');
  text(`${remaining()}`, 530, 52, 54, '#ffd23f', 'center', 900);
  text(remaining() === 1 ? 'difference left' : 'differences left', 592, 34, 21, '#fff3d6', 'left', 900);
  text(`to find · found ${game.found.size} / ${scene().diffs.length}`, 592, 58, 16, '#c9bdf0', 'left', 700);
  scene().diffs.forEach((d, i) => {
    const x = 598 + i * 20;
    circle(ctx, x, 80, 5.5, game.found.has(i) ? '#2ec4b6' : 'rgba(255,255,255,0.22)');
    if (game.found.has(i)) text('✓', x, 80, 9, '#10312d', 'center', 900);
  });

  const urgent = mode().timeScale && game.timeLeft <= 20 && game.state === 'playing';
  const clock = mode().timeScale
    ? `${Math.floor(game.timeLeft / 60)}:${String(Math.floor(game.timeLeft % 60)).padStart(2, '0')}`
    : `${Math.floor(game.elapsed / 60)}:${String(Math.floor(game.elapsed % 60)).padStart(2, '0')}`;
  pill(1052, 14, 200, 76, urgent && Math.floor(now / 350) % 2 ? 'rgba(228,87,46,0.35)' : 'rgba(255,255,255,0.07)', urgent ? '#e4572e' : 'rgba(255,255,255,0.25)');
  text(clock, 1152, 40, 34, urgent ? '#ffb59d' : '#ffffff', 'center', 900);
  text(mode().timeScale ? 'time left' : 'time taken', 1152, 70, 14, '#c9bdf0', 'center', 700);

  pill(856, 14, 182, 76, 'rgba(255,255,255,0.07)', 'rgba(255,255,255,0.25)');
  text(String(game.score), 947, 40, 32, '#ffffff', 'center', 900);
  text(game.combo > 0 ? `score · combo ×${game.combo + 1}` : `score · best ${game.best}`, 947, 70, 14, '#c9bdf0', 'center', 700);
}

function drawPanel(panel, now) {
  const x = PANEL_X[panel];
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  roundRect(ctx, x - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 18, '#f2e6cf');
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 13); ctx.clip();
  ctx.translate(x, PANEL_Y);
  scene().draw(ctx, panel);
  ctx.restore();

  // Markers on both pictures for every difference found.
  scene().diffs.forEach((d, i) => {
    if (!game.found.has(i)) return;
    const cx = x + d.x, cy = PANEL_Y + d.y, r = Math.max(24, d.r * 0.82);
    const pulse = 1 + 0.05 * Math.sin(now / 260 + i);
    ctx.beginPath(); ctx.arc(cx, cy, r * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#2ec4b6'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * pulse + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.4; ctx.stroke();
    circle(ctx, cx + r * 0.72, cy - r * 0.72, 13, '#2ec4b6');
    text('✓', cx + r * 0.72, cy - r * 0.71, 16, '#ffffff', 'center', 900);
  });

  if (game.hint && now < game.hint.until) {
    const d = scene().diffs[game.hint.index];
    const t = Math.max(0, Math.min(1, 1 - (game.hint.until - now) / 2200));
    const r = 92 - t * 34 + Math.sin(now / 110) * 5;
    glow(ctx, x + d.x, PANEL_Y + d.y, r + 26, 'rgba(255,210,63,0.30)');
    ctx.beginPath(); ctx.arc(x + d.x, PANEL_Y + d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.setLineDash([12, 9]); ctx.stroke(); ctx.setLineDash([]);
  }

  pill(x + 10, PANEL_Y + PANEL_H - 34, panel === 0 ? 104 : 62, 24, 'rgba(18,14,40,0.62)');
  text(panel === 0 ? 'ORIGINAL' : 'TWIN', x + 20, PANEL_Y + PANEL_H - 21, 14, 'rgba(255,255,255,0.95)', 'left', 900);
}

function drawBottomBar(now) {
  // Progress lanterns for the three scenes.
  SCENES.forEach((s, i) => {
    const x = 596 + i * 44, y = 703;
    circle(ctx, x, y, 12, i === game.level ? 'rgba(255,210,63,0.28)' : 'rgba(255,255,255,0.07)');
    text(String(i + 1), x, y, 13, i === game.level ? '#ffd23f' : '#c9bdf0', 'center', 900);
  });
  if (game.toast && now < game.toastUntil) {
    const w = Math.min(760, 40 + game.toast.length * 10.5);
    pill(640 - w / 2, 578, w, 42, 'rgba(20,16,44,0.88)', 'rgba(255,210,63,0.65)');
    text(game.toast, 640, 600, 19, '#fff3d6', 'center', 800);
  } else {
    text('Click a difference in either picture · arrows + Enter also work · wrong clicks cost you',
      640, 600, 16, '#c9bdf0', 'center', 600);
  }
  BUTTONS.forEach((b) => {
    const hover = game.mouse.x >= b.x && game.mouse.x <= b.x + b.w && game.mouse.y >= b.y && game.mouse.y <= b.y + b.h;
    pill(b.x, b.y, b.w, b.h, hover ? 'rgba(255,210,63,0.24)' : 'rgba(255,255,255,0.08)', hover ? '#ffd23f' : 'rgba(255,255,255,0.28)');
    text(b.label(), b.x + b.w / 2, b.y + b.h / 2 + 1, 17, '#fff3d6', 'center', 800);
  });
  text(`mistakes ${game.mistakes}`, 640, 663, 15, '#9d8fd0', 'center', 700);
}

function drawEffects(now) {
  game.marks = game.marks.filter((m) => now - m.born < 1100);
  game.marks.forEach((m) => {
    const t = (now - m.born) / 1100;
    ctx.globalAlpha = 1 - t;
    if (m.kind === 'wrong') {
      line(ctx, m.x - 14, m.y - 14, m.x + 14, m.y + 14, '#ff5d5d', 6);
      line(ctx, m.x + 14, m.y - 14, m.x - 14, m.y + 14, '#ff5d5d', 6);
    }
    text(m.label, m.x, m.y - 34 - t * 34, 22, m.kind === 'found' ? '#7bf1d3' : '#ff9d9d', 'center', 900);
    ctx.globalAlpha = 1;
  });
  game.particles = game.particles.filter((p) => now - p.born < p.life);
  game.particles.forEach((p) => {
    const t = (now - p.born) / 1000;
    const x = p.x + p.vx * t, y = p.y + p.vy * t + 150 * t * t;
    ctx.globalAlpha = Math.max(0, 1 - (now - p.born) / p.life);
    star(ctx, x, y, 5.5, p.color);
    ctx.globalAlpha = 1;
  });
  // Mouse / keyboard aiming ring.
  if (game.state === 'playing' && game.mouse.panel >= 0) {
    ctx.beginPath(); ctx.arc(game.mouse.x, game.mouse.y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.4; ctx.stroke();
    circle(ctx, game.mouse.x, game.mouse.y, 2.6, '#ffffff');
  }
  if (game.state === 'playing' && game.cross.active) {
    const x = PANEL_X[game.cross.panel] + game.cross.x, y = PANEL_Y + game.cross.y;
    ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]);
    line(ctx, x - 38, y, x - 14, y, '#ffd23f', 3); line(ctx, x + 14, y, x + 38, y, '#ffd23f', 3);
    line(ctx, x, y - 38, x, y - 14, '#ffd23f', 3); line(ctx, x, y + 14, x, y + 38, '#ffd23f', 3);
  }
}

function drawOverlay(now) {
  if (game.state === 'playing') return;
  ctx.fillStyle = 'rgba(14,10,34,0.66)'; ctx.fillRect(0, 0, W, H);
  const w = 620, h = 330, x = (W - w) / 2, y = (H - h) / 2 - 10;
  roundRect(ctx, x, y, w, h, 26, '#241d4a');
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 26); ctx.stroke();
  if (game.state === 'paused') {
    text('Paused', 640, y + 92, 52, '#ffe9a8', 'center', 900);
    text('The lanterns wait. Press P to keep hunting.', 640, y + 152, 20, '#e8e0ff', 'center', 600);
    text('H hint · R restart · 1/2/3 mode · M sound', 640, y + 204, 17, '#c9bdf0', 'center', 600);
    return;
  }
  if (game.state === 'lost') {
    text('The lanterns went out', 640, y + 78, 44, '#ffb59d', 'center', 900);
    text(`${remaining()} of ${scene().diffs.length} differences stayed hidden in ${scene().name}.`,
      640, y + 134, 20, '#e8e0ff', 'center', 600);
    text(`Score ${game.score} · best ${game.best}`, 640, y + 176, 20, '#fff3d6', 'center', 800);
    pill(490, y + 222, 300, 58, '#ffd23f');
    text('Try again (Enter)', 640, y + 252, 22, '#33255c', 'center', 900);
    return;
  }
  const campaign = game.state === 'campaign';
  text(campaign ? 'Every lantern lit!' : `${scene().name} complete!`, 640, y + 70, 44, '#ffe9a8', 'center', 900);
  const stars = starsForLevel();
  for (let i = 0; i < 3; i++) star(ctx, 640 + (i - 1) * 64, y + 132, 26, i < stars ? '#ffd23f' : 'rgba(255,255,255,0.18)');
  text(campaign
    ? `All three scenes solved · final score ${game.score}`
    : `All ${scene().diffs.length} differences found · score ${game.score}`,
  640, y + 186, 20, '#e8e0ff', 'center', 700);
  text(`mistakes ${game.mistakes} · hints left ${game.hintsLeft} · best ${game.best}`, 640, y + 218, 16, '#c9bdf0', 'center', 600);
  pill(490, y + 244, 300, 58, '#ffd23f');
  text(campaign ? 'Play again (Enter)' : 'Next scene (Enter)', 640, y + 274, 22, '#33255c', 'center', 900);
}

// ---------- input ----------
function toGameCoords(event) {
  const r = canvas.getBoundingClientRect();
  return { x: ((event.clientX - r.left) / r.width) * W, y: ((event.clientY - r.top) / r.height) * H };
}

function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return -1;
  if (x >= PANEL_X[0] && x <= PANEL_X[0] + PANEL_W) return 0;
  if (x >= PANEL_X[1] && x <= PANEL_X[1] + PANEL_W) return 1;
  return -1;
}

function pressButton(id) {
  playClick();
  if (id === 'hint') useHint();
  else if (id === 'pause') togglePause();
  else if (id === 'restart') startLevel(game.level);
  else if (id === 'mode') { game.mode = (game.mode + 1) % MODES.length; startLevel(game.level); toast(`Mode: ${mode().name}`); }
  else if (id === 'sound') toast(toggleMute() ? 'Sound off' : 'Sound on');
}

function togglePause() {
  if (game.state === 'playing') { game.state = 'paused'; announce('Paused.'); }
  else if (game.state === 'paused') { game.state = 'playing'; announce('Resumed.'); }
}

function advance() {
  if (game.state === 'won') startLevel(game.level + 1);
  else if (game.state === 'lost') startLevel(game.level);
  else if (game.state === 'campaign') startLevel(0, false);
}

canvas.addEventListener('pointermove', (e) => {
  const p = toGameCoords(e);
  game.mouse = { x: p.x, y: p.y, panel: panelAt(p.x, p.y) };
});

canvas.addEventListener('pointerdown', (e) => {
  const p = toGameCoords(e);
  if (game.state === 'won' || game.state === 'lost' || game.state === 'campaign') {
    if (p.x >= 490 && p.x <= 790 && p.y >= 430 && p.y <= 520) advance();
    return;
  }
  const btn = BUTTONS.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (btn) { pressButton(btn.id); return; }
  const panel = panelAt(p.x, p.y);
  if (panel >= 0) {
    game.cross.active = false;
    tryMark(panel, p.x - PANEL_X[panel], p.y - PANEL_Y);
  }
});

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'h') useHint();
  else if (k === 'p' || k === 'escape') togglePause();
  else if (k === 'r') startLevel(game.level);
  else if (k === 'm') toast(toggleMute() ? 'Sound off' : 'Sound on');
  else if (k === '1' || k === '2' || k === '3') {
    game.mode = Number(k) - 1; startLevel(game.level); toast(`Mode: ${mode().name}`);
  } else if (k === 'enter' || k === ' ') {
    if (game.state !== 'playing') advance();
    else if (game.cross.active) tryMark(game.cross.panel, game.cross.x, game.cross.y);
  } else if (k === 'tab') {
    e.preventDefault();
    game.cross.active = true;
    game.cross.panel = 1 - game.cross.panel;
  } else if (k.startsWith('arrow')) {
    game.cross.active = true;
    const step = e.shiftKey ? 42 : 14;
    if (k === 'arrowleft') game.cross.x -= step;
    if (k === 'arrowright') game.cross.x += step;
    if (k === 'arrowup') game.cross.y -= step;
    if (k === 'arrowdown') game.cross.y += step;
    game.cross.x = Math.max(8, Math.min(PANEL_W - 8, game.cross.x));
    game.cross.y = Math.max(8, Math.min(PANEL_H - 8, game.cross.y));
  }
});

// ---------- screenshot presets (real game state, frozen clock) ----------
function applyShotPreset() {
  if (!shot) return false;
  const presets = {
    cover: { level: 0, found: [0, 4, 7, 5], score: 475, timeLeft: 107, mistakes: 1, toast: 'The lighthouse lamp went dark — 6 to go' },
    garden: { level: 1, found: [2, 4, 7, 0, 10], score: 1240, timeLeft: 98, mistakes: 1, toast: 'The clock tells another time — 6 to go' },
    market: { level: 2, found: [0, 3, 6, 11], score: 2180, timeLeft: 121, mistakes: 2, hint: 8, toast: 'A lantern glows near one difference…' },
    win: { level: 0, found: 'all', score: 1730, timeLeft: 64, mistakes: 1, won: true },
  };
  const p = presets[shot] || presets.cover;
  startLevel(p.level, false);
  game.found = new Set(p.found === 'all' ? scene().diffs.map((d, i) => i) : p.found);
  game.score = p.score; game.best = Math.max(game.best, p.score);
  game.timeLeft = p.timeLeft; game.mistakes = p.mistakes;
  game.combo = 2;
  if (p.hint !== undefined) { game.hintsLeft = 2; game.hint = { index: p.hint, until: performance.now() + 60000 }; }
  if (p.toast) toast(p.toast, 600);
  if (p.won) game.state = 'won';
  game.mouse = { x: -99, y: -99, panel: -1 };
  return true;
}

// ---------- main loop ----------
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.state === 'playing' && !shot) {
    game.elapsed += dt;
    if (mode().timeScale) {
      game.timeLeft -= dt;
      const sec = Math.ceil(game.timeLeft);
      if (sec !== game.lastTickSecond) {
        game.lastTickSecond = sec;
        if (sec <= 10 && sec > 0) playTick();
      }
      if (game.timeLeft <= 0) { game.timeLeft = 0; loseLevel(); }
    }
  }
  drawBackground(now);
  drawHud(now);
  drawPanel(0, now);
  drawPanel(1, now);
  drawBottomBar(now);
  drawEffects(now);
  drawOverlay(now);
  requestAnimationFrame(frame);
}

startLevel(Math.max(0, Math.min(SCENES.length - 1, Number(params.get('level') || 1) - 1)), false);
applyShotPreset();
requestAnimationFrame(frame);
