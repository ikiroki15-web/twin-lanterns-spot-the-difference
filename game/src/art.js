// Shared drawing helpers for the hand-built procedural scenes.
// Every picture is drawn with canvas paths at run time: no image assets,
// so the left and right panels can differ in exactly the listed spots.

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function rect(c, x, y, w, h, fill) {
  c.fillStyle = fill; c.fillRect(x, y, w, h);
}

export function roundRect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function poly(c, pts, fill) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function line(c, x1, y1, x2, y2, stroke, width = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = 'round'; c.stroke();
}

export function curve(c, x1, y1, cx, cy, x2, y2, stroke, width = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2);
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = 'round'; c.stroke();
}

export function gradient(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  stops.forEach(([at, col]) => g.addColorStop(at, col));
  c.fillStyle = g; c.fillRect(x, y, w, h);
}

export function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,220,150,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}

export function star(c, x, y, r, fill = '#ffe9a8') {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}

export function sparkleStars(c, seed, w, h, count, color = 'rgba(255,240,200,0.85)') {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w, y = rnd() * h, r = 0.8 + rnd() * 1.9;
    circle(c, x, y, r, color);
    if (rnd() > 0.82) star(c, x, y, r * 3.2, 'rgba(255,233,168,0.75)');
  }
}

export function cloud(c, x, y, s, fill) {
  ellipse(c, x, y, 34 * s, 15 * s, fill);
  ellipse(c, x - 24 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ellipse(c, x + 26 * s, y + 5 * s, 26 * s, 13 * s, fill);
  ellipse(c, x + 2 * s, y - 10 * s, 24 * s, 14 * s, fill);
}

export function bird(c, x, y, s, stroke = '#2b2340') {
  curve(c, x - 13 * s, y, x - 5 * s, y - 8 * s, x, y, stroke, 2.4 * s);
  curve(c, x, y, x + 5 * s, y - 8 * s, x + 13 * s, y, stroke, 2.4 * s);
}

export function lantern(c, x, y, r, body, cap = '#5b3a29') {
  glow(c, x, y, r * 3.1, 'rgba(255,196,96,0.30)');
  ellipse(c, x, y, r * 0.82, r, body);
  c.strokeStyle = 'rgba(120,60,20,0.45)'; c.lineWidth = 1.2;
  for (const k of [-0.45, 0, 0.45]) {
    c.beginPath(); c.ellipse(x, y, Math.max(2, r * Math.abs(k) + 2), r, 0, 0, Math.PI * 2); c.stroke();
  }
  rect(c, x - r * 0.42, y - r - 4, r * 0.84, 5, cap);
  rect(c, x - r * 0.42, y + r - 1, r * 0.84, 5, cap);
  line(c, x, y + r + 4, x, y + r + 13, '#d94f30', 2.5);
  circle(c, x, y + r + 15, 3, '#f2b33d');
}

export function stringLights(c, x1, y1, x2, y2, sag, count, colors, seed = 7) {
  const rnd = seededRandom(seed);
  curve(c, x1, y1, (x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2, 'rgba(40,30,60,0.75)', 2);
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    const col = colors[i % colors.length];
    line(c, x, y, x, y + 7, 'rgba(40,30,60,0.8)', 1.6);
    glow(c, x, y + 13, 17, 'rgba(255,205,110,0.28)');
    circle(c, x, y + 13, 5.2 + rnd() * 1.2, col);
    circle(c, x - 1.6, y + 11, 1.6, 'rgba(255,255,255,0.85)');
  }
}

export function flower(c, x, y, r, petal, center = '#ffd23f') {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ellipse(c, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.55, r * 0.38, petal, a);
  }
  circle(c, x, y, r * 0.42, center);
  circle(c, x - r * 0.14, y - r * 0.14, r * 0.13, 'rgba(255,255,255,0.7)');
}

export function leafSprig(c, x, y, s, fill = '#3e9b5f') {
  line(c, x, y, x, y - 26 * s, '#2f7a49', 2.4 * s);
  for (let i = 0; i < 4; i++) {
    const yy = y - (6 + i * 6) * s;
    ellipse(c, x - 8 * s, yy, 9 * s, 4.5 * s, fill, -0.6);
    ellipse(c, x + 8 * s, yy - 3 * s, 9 * s, 4.5 * s, fill, 0.6);
  }
}

export function cat(c, x, y, s, fur = '#3a3350', bell = '#f2b33d') {
  // Sitting cat silhouette with ears, curled tail and a collar bell.
  curve(c, x + 16 * s, y, x + 34 * s, y - 4 * s, x + 30 * s, y - 26 * s, fur, 7 * s);
  ellipse(c, x, y - 16 * s, 17 * s, 20 * s, fur);
  circle(c, x - 2 * s, y - 42 * s, 14 * s, fur);
  poly(c, [[x - 14 * s, y - 50 * s], [x - 12 * s, y - 64 * s], [x - 4 * s, y - 54 * s]], fur);
  poly(c, [[x + 3 * s, y - 54 * s], [x + 9 * s, y - 65 * s], [x + 12 * s, y - 49 * s]], fur);
  circle(c, x - 7 * s, y - 43 * s, 1.9 * s, '#ffd23f');
  circle(c, x + 3 * s, y - 43 * s, 1.9 * s, '#ffd23f');
  if (bell) circle(c, x - 2 * s, y - 29 * s, 4 * s, bell);
  ellipse(c, x - 12 * s, y - 1 * s, 9 * s, 4 * s, fur);
  ellipse(c, x + 10 * s, y - 1 * s, 9 * s, 4 * s, fur);
}

export function boat(c, x, y, s, sail, hull = '#7a4a2b', flag = '#e4572e') {
  line(c, x, y - 74 * s, x, y - 8 * s, '#4a3220', 3.4 * s);
  poly(c, [[x + 3 * s, y - 72 * s], [x + 3 * s, y - 14 * s], [x + 42 * s, y - 14 * s]], sail);
  poly(c, [[x - 3 * s, y - 64 * s], [x - 3 * s, y - 14 * s], [x - 32 * s, y - 14 * s]], '#f6ead2');
  if (flag) poly(c, [[x, y - 76 * s], [x + 20 * s, y - 70 * s], [x, y - 64 * s]], flag);
  poly(c, [[x - 44 * s, y - 10 * s], [x + 48 * s, y - 10 * s], [x + 34 * s, y + 10 * s], [x - 30 * s, y + 10 * s]], hull);
  rect(c, x - 44 * s, y - 13 * s, 92 * s, 5 * s, '#96603a');
  circle(c, x - 18 * s, y, 4.4 * s, '#ffd23f');
  circle(c, x + 2 * s, y, 4.4 * s, '#ffd23f');
  circle(c, x + 22 * s, y, 4.4 * s, '#ffd23f');
}

export function house(c, x, y, w, h, wall, roof, litWindows) {
  rect(c, x, y, w, h, wall);
  poly(c, [[x - 7, y], [x + w / 2, y - h * 0.42], [x + w + 7, y]], roof);
  rect(c, x + w * 0.68, y - h * 0.34, 11, 24, '#8a5a44');
  const cols = Math.max(2, Math.round(w / 34));
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < 2; j++) {
      const wx = x + 12 + i * ((w - 24) / Math.max(1, cols - 1 || 1)) - 7;
      const wy = y + 16 + j * (h * 0.34);
      const lit = litWindows.includes(i * 2 + j);
      roundRect(c, wx, wy, 15, 19, 3, lit ? '#ffd873' : '#33415e');
      line(c, wx + 7.5, wy, wx + 7.5, wy + 19, 'rgba(90,60,30,0.55)', 1.4);
      line(c, wx, wy + 9.5, wx + 15, wy + 9.5, 'rgba(90,60,30,0.55)', 1.4);
    }
  }
}

export function tree(c, x, y, s, greens = ['#2f7a49', '#3e9b5f', '#57b06e']) {
  poly(c, [[x - 7 * s, y], [x + 7 * s, y], [x + 3 * s, y - 62 * s], [x - 3 * s, y - 62 * s]], '#6b4630');
  line(c, x, y - 44 * s, x - 26 * s, y - 70 * s, '#6b4630', 6 * s);
  line(c, x, y - 50 * s, x + 28 * s, y - 76 * s, '#6b4630', 6 * s);
  const blobs = [[0, -96, 42], [-34, -76, 30], [34, -78, 32], [-14, -116, 30], [18, -114, 28]];
  blobs.forEach(([dx, dy, r], i) => circle(c, x + dx * s, y + dy * s, r * s, greens[i % greens.length]));
}

export function butterfly(c, x, y, s, wing = '#b388ff') {
  ellipse(c, x - 11 * s, y - 6 * s, 12 * s, 8 * s, wing, -0.55);
  ellipse(c, x + 11 * s, y - 6 * s, 12 * s, 8 * s, wing, 0.55);
  ellipse(c, x - 9 * s, y + 7 * s, 9 * s, 6.5 * s, wing, 0.5);
  ellipse(c, x + 9 * s, y + 7 * s, 9 * s, 6.5 * s, wing, -0.5);
  ellipse(c, x, y, 3 * s, 11 * s, '#33304d');
  curve(c, x, y - 10 * s, x - 7 * s, y - 19 * s, x - 11 * s, y - 20 * s, '#33304d', 1.6 * s);
  curve(c, x, y - 10 * s, x + 7 * s, y - 19 * s, x + 11 * s, y - 20 * s, '#33304d', 1.6 * s);
  circle(c, x - 12 * s, y - 7 * s, 2.6 * s, 'rgba(255,255,255,0.75)');
  circle(c, x + 12 * s, y - 7 * s, 2.6 * s, 'rgba(255,255,255,0.75)');
}

export function bee(c, x, y, s, stripes = 3) {
  ellipse(c, x - 6 * s, y - 11 * s, 10 * s, 6 * s, 'rgba(220,240,255,0.85)', -0.5);
  ellipse(c, x + 8 * s, y - 11 * s, 10 * s, 6 * s, 'rgba(220,240,255,0.85)', 0.5);
  ellipse(c, x, y, 16 * s, 12 * s, '#f6c945');
  c.save();
  c.beginPath(); c.ellipse(x, y, 16 * s, 12 * s, 0, 0, Math.PI * 2); c.clip();
  for (let i = 0; i < stripes; i++) rect(c, x - 10 * s + i * 9 * s, y - 13 * s, 5 * s, 26 * s, '#33304d');
  c.restore();
  circle(c, x + 13 * s, y - 2 * s, 2 * s, '#33304d');
}

export function mushroom(c, x, y, s, cap = '#d94f30', spots = 4) {
  roundRect(c, x - 8 * s, y - 20 * s, 16 * s, 22 * s, 6 * s, '#f6ead2');
  c.beginPath(); c.arc(x, y - 18 * s, 24 * s, Math.PI, 0); c.closePath();
  c.fillStyle = cap; c.fill();
  const rnd = seededRandom(31);
  for (let i = 0; i < spots; i++) {
    circle(c, x - 15 * s + rnd() * 30 * s, y - 24 * s - rnd() * 13 * s, (2.6 + rnd() * 2) * s, '#fff3d6');
  }
}

export function crate(c, x, y, w, h, fruit) {
  rect(c, x, y, w, h, '#9a6a42');
  line(c, x, y + h * 0.36, x + w, y + h * 0.36, '#7a4f2e', 3);
  line(c, x, y + h * 0.7, x + w, y + h * 0.7, '#7a4f2e', 3);
  line(c, x + 5, y, x + 5, y + h, '#7a4f2e', 3);
  line(c, x + w - 5, y, x + w - 5, y + h, '#7a4f2e', 3);
  const rnd = seededRandom(x * 3 + y);
  for (let i = 0; i < 7; i++) {
    const fx = x + 11 + rnd() * (w - 22), fy = y - 4 - rnd() * 8;
    circle(c, fx, fy, 8.5, fruit[i % fruit.length]);
    circle(c, fx - 2.5, fy - 2.5, 2.2, 'rgba(255,255,255,0.65)');
  }
}
