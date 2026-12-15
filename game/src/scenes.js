// Three original hand-drawn scenes. draw(c, v) paints the same picture twice;
// v=1 (right panel) flips exactly the listed differences and nothing else,
// so every marker the player earns sits on a real, fair visual change.
import {
  bee, bird, boat, butterfly, cat, circle, cloud, crate, curve, ellipse, flower,
  glow, gradient, house, lantern, leafSprig, line, mushroom, poly, rect,
  roundRect, seededRandom, sparkleStars, star, stringLights, tree,
} from './art.js';

export const PANEL_W = 596;
export const PANEL_H = 462;

function drawHarbor(c, v) {
  gradient(c, 0, 0, PANEL_W, PANEL_H, [[0, '#241b4d'], [0.45, '#5b3a7a'], [0.68, '#c65d63'], [0.72, '#2e4a7a'], [1, '#16294d']]);
  sparkleStars(c, 101, PANEL_W, 240, 90);
  // Moon: crescent on the left, full on the right. [diff]
  glow(c, 512, 58, 62, 'rgba(255,236,180,0.35)');
  circle(c, 512, 58, 27, '#ffeec2');
  if (!v) circle(c, 526, 50, 24, '#33255c');
  else { circle(c, 502, 50, 5, '#e8d5a0'); circle(c, 520, 68, 4, '#e8d5a0'); }
  // One bold star that only the left picture has. [diff]
  if (!v) star(c, 118, 66, 13, '#fff3b0');
  cloud(c, 210, 58, 1, 'rgba(70,52,110,0.85)');
  if (v) cloud(c, 258, 44, 0.72, 'rgba(70,52,110,0.85)'); // extra puff [diff]
  cloud(c, 392, 92, 0.8, 'rgba(84,60,122,0.8)');
  cloud(c, 66, 128, 0.65, 'rgba(84,60,122,0.75)');
  bird(c, 300, 128, 1); bird(c, 332, 142, 0.8);
  if (v) bird(c, 362, 112, 0.95); // third bird [diff]
  // Distant headland and harbour houses.
  poly(c, [[0, 318], [150, 262], [300, 306], [430, 282], [596, 322], [596, 340], [0, 340]], '#2c2750');
  house(c, 22, 238, 92, 84, '#7a4a63', '#46315e', [0, 3, 4]);
  house(c, 122, 252, 78, 70, '#96607a', '#51386b', [1, 2]);
  // The parlour window: warm on the left, dark on the right. [diff]
  roundRect(c, 78, 272, 16, 20, 3, v ? '#33415e' : '#ffd873');
  line(c, 86, 272, 86, 292, 'rgba(90,60,30,0.6)', 1.5);
  line(c, 78, 282, 94, 282, 'rgba(90,60,30,0.6)', 1.5);
  // Lantern string across the quay; the middle lantern changes colour. [diff]
  curve(c, 16, 168, 150, 206, 292, 176, 'rgba(30,22,52,0.85)', 2.2);
  const lanternCols = ['#e4572e', '#f2b33d', v ? '#2ec4b6' : '#e4572e', '#f2b33d', '#e4572e'];
  lanternCols.forEach((col, i) => {
    const t = i / 4, x = 34 + t * 240, y = 176 + Math.sin(t * Math.PI) * 20;
    line(c, x, y - 16, x, y - 8, '#2b2340', 2);
    lantern(c, x, y + 4, 12, col);
  });
  // Lighthouse on its rock; lamp lit only on the left. [diff]
  poly(c, [[452, 462], [478, 356], [548, 342], [596, 392], [596, 462]], '#232038');
  poly(c, [[492, 352], [500, 196], [528, 196], [538, 352]], '#f2e6cf');
  poly(c, [[497, 300], [500, 252], [529, 252], [533, 300]], '#d94f30');
  poly(c, [[501, 218], [502, 196], [527, 196], [528, 218]], '#d94f30');
  rect(c, 496, 182, 36, 8, '#33304d');
  roundRect(c, 502, 156, 24, 27, 4, v ? '#3d4a6b' : '#ffe27a');
  if (!v) {
    glow(c, 514, 170, 54, 'rgba(255,226,122,0.5)');
    poly(c, [[502, 162], [372, 128], [372, 196], [502, 180]], 'rgba(255,226,122,0.16)');
  }
  poly(c, [[498, 156], [514, 134], [530, 156]], '#33304d');
  roundRect(c, 508, 316, 13, 24, 6, '#46315e');
  // Sea: moon path, wavelets, reflections.
  const rnd = seededRandom(55);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * PANEL_W, y = 344 + rnd() * 108, w = 12 + rnd() * 30;
    curve(c, x, y, x + w / 2, y - 4, x + w, y, `rgba(150,190,235,${0.16 + rnd() * 0.3})`, 2);
  }
  for (let i = 0; i < 12; i++) {
    const y = 348 + i * 9, w = 14 + rnd() * 34;
    curve(c, 512 - w / 2 + (rnd() - 0.5) * 16, y, 512, y - 3, 512 + w / 2, y, 'rgba(255,226,150,0.5)', 2.4);
  }
  // Boats. The middle sail changes colour. [diff]
  boat(c, 120, 392, 0.78, '#f2b33d', '#6b4630', '#2ec4b6');
  boat(c, 262, 382, 1.05, v ? '#2ec4b6' : '#e4572e', '#7a4a2b', '#ffd23f');
  boat(c, 404, 404, 0.66, '#b388ff', '#5d3d63', '#e4572e');
  // Buoy: red on the left, teal on the right. [diff]
  ellipse(c, 368, 432, 20, 6, 'rgba(120,170,225,0.35)');
  poly(c, [[354, 430], [382, 430], [374, 408], [362, 408]], v ? '#2ec4b6' : '#e4572e');
  rect(c, 360, 416, 16, 5, '#f6ead2');
  circle(c, 368, 404, 4.5, '#ffd23f');
  // Pier, posts and the harbour cat; its bell vanishes on the right. [diff]
  rect(c, 0, 434, 330, 12, '#4a3220');
  for (let x = 14; x < 330; x += 42) rect(c, x, 434, 8, 28, '#3a2818');
  for (let x = 8; x < 330; x += 26) line(c, x, 434, x, 446, 'rgba(0,0,0,0.28)', 2);
  cat(c, 452, 452, 0.92, '#2e2a44', v ? null : '#f2b33d');
  lantern(c, 318, 408, 11, '#f2b33d');
  line(c, 318, 434, 318, 420, '#2b2340', 3);
}

function drawGarden(c, v) {
  gradient(c, 0, 0, PANEL_W, PANEL_H, [[0, '#bfe8ff'], [0.5, '#e8f7d9'], [0.74, '#a8d98a'], [1, '#6fae5c']]);
  // Sun with rays; two rays are missing on the right. [diff]
  glow(c, 84, 72, 76, 'rgba(255,226,122,0.55)');
  const rays = v ? 8 : 10;
  for (let i = 0; i < rays; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    line(c, 84 + Math.cos(a) * 38, 72 + Math.sin(a) * 38, 84 + Math.cos(a) * 54, 72 + Math.sin(a) * 54, '#f2b33d', 5);
  }
  circle(c, 84, 72, 31, '#ffd23f');
  circle(c, 74, 66, 3.4, '#8a5a1d'); circle(c, 94, 66, 3.4, '#8a5a1d');
  curve(c, 74, 80, 84, 88, 94, 80, '#8a5a1d', 3);
  cloud(c, 238, 58, 0.9, 'rgba(255,255,255,0.92)');
  cloud(c, 486, 52, 0.75, 'rgba(255,255,255,0.9)');
  bird(c, 392, 108, 0.9, '#4a6b8a');
  if (v) bird(c, 178, 118, 0.85, '#4a6b8a'); // extra bird [diff]
  // Glasshouse dome behind everything.
  c.strokeStyle = 'rgba(120,180,210,0.55)'; c.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    c.beginPath(); c.arc(298, 348, 120 + i * 46, Math.PI, 0); c.stroke();
  }
  for (let i = -3; i <= 3; i++) line(c, 298 + i * 74, 348, 298 + i * 30, 128, 'rgba(120,180,210,0.4)', 2.4);
  // Clock tower in the middle; the hands tell a different time. [diff]
  rect(c, 272, 150, 52, 198, '#c98a5e');
  rect(c, 264, 140, 68, 14, '#8a5a44');
  poly(c, [[262, 140], [298, 104], [334, 140]], '#5d8a6b');
  circle(c, 298, 182, 30, '#fff8e6');
  c.beginPath(); c.arc(298, 182, 30, 0, Math.PI * 2);
  c.strokeStyle = '#6b4630'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 298 + Math.cos(a) * 24, 182 + Math.sin(a) * 24, 298 + Math.cos(a) * 27, 182 + Math.sin(a) * 27, '#6b4630', 2.4);
  }
  const hourA = v ? -0.6 : -2.2, minA = v ? 2.4 : 0.5;
  line(c, 298, 182, 298 + Math.cos(hourA) * 15, 182 + Math.sin(hourA) * 15, '#33304d', 4.5);
  line(c, 298, 182, 298 + Math.cos(minA) * 22, 182 + Math.sin(minA) * 22, '#33304d', 3.2);
  circle(c, 298, 182, 3.6, '#d94f30');
  roundRect(c, 286, 292, 24, 56, 11, '#6b4630');
  circle(c, 304, 322, 3, '#ffd23f');
  roundRect(c, 286, 232, 24, 30, 8, '#ffe9a8');
  // Trees; the right-hand tree carries apples only on the left. [diff]
  tree(c, 96, 356, 1.05);
  tree(c, 500, 360, 1.12);
  if (!v) [[468, 252], [500, 232], [530, 258], [486, 282], [522, 292]].forEach(([x, y]) => {
    circle(c, x, y, 7, '#e4572e'); circle(c, x - 2, y - 2, 2, 'rgba(255,255,255,0.7)');
  });
  // Fountain; its crown orb changes colour. [diff]
  ellipse(c, 298, 428, 92, 20, '#7fb6d9');
  ellipse(c, 298, 424, 92, 19, '#a8d4ef');
  rect(c, 290, 356, 16, 66, '#9db8c9');
  ellipse(c, 298, 362, 44, 11, '#a8d4ef');
  circle(c, 298, 334, 14, v ? '#b388ff' : '#f2b33d');
  circle(c, 293, 329, 4, 'rgba(255,255,255,0.65)');
  const rnd = seededRandom(77);
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI, d = 18 + rnd() * 58;
    circle(c, 298 + Math.cos(a) * d, 352 - Math.sin(a) * 26 + rnd() * 22, 2.2, 'rgba(190,225,250,0.9)');
  }
  curve(c, 262, 356, 244, 392, 238, 420, 'rgba(160,210,245,0.85)', 3.4);
  curve(c, 334, 356, 352, 392, 358, 420, 'rgba(160,210,245,0.85)', 3.4);
  // Flower beds, grass tufts, path stones.
  const bed = seededRandom(9);
  for (let i = 0; i < 46; i++) {
    const x = 16 + bed() * 564, y = 386 + bed() * 66;
    if (Math.abs(x - 298) < 104 && y > 398) continue;
    flower(c, x, y, 6 + bed() * 5, ['#ff8fab', '#ffd23f', '#b388ff', '#ff9f68', '#ffffff'][i % 5]);
  }
  for (let i = 0; i < 40; i++) leafSprig(c, 14 + bed() * 568, 398 + bed() * 58, 0.55 + bed() * 0.5);
  [[210, 448], [258, 454], [338, 454], [386, 448]].forEach(([x, y]) => ellipse(c, x, y, 24, 8, '#cbbfa8'));
  // Hero flower changes colour. [diff]
  line(c, 108, 404, 108, 366, '#2f7a49', 4);
  ellipse(c, 94, 388, 13, 6, '#3e9b5f', -0.6);
  flower(c, 108, 354, 21, v ? '#4cc9f0' : '#ff5d8f');
  // Bee loses a stripe. [diff]  Butterfly leaves. [diff]
  bee(c, 168, 196, 1.15, v ? 2 : 3);
  curve(c, 128, 226, 150, 208, 158, 202, 'rgba(90,90,90,0.4)', 2);
  if (!v) butterfly(c, 440, 158, 1.25, '#b388ff');
  butterfly(c, 404, 238, 0.85, '#ff9f68');
  // Mushroom spots, watering can, striped pot. [diffs]
  mushroom(c, 500, 432, 1.05, '#d94f30', v ? 2 : 5);
  mushroom(c, 462, 442, 0.66, '#e88ca0', 3);
  const can = v ? '#e4572e' : '#2a9d8f';
  poly(c, [[392, 408], [364, 386], [356, 396], [392, 424]], can);
  circle(c, 358, 391, 8, '#6b7280');
  roundRect(c, 390, 396, 48, 38, 9, can);
  curve(c, 398, 396, 414, 376, 432, 396, can, 6);
  curve(c, 438, 402, 458, 406, 452, 430, can, 6);
  rect(c, 404, 388, 18, 9, '#6b7280');
  circle(c, 414, 415, 7, 'rgba(255,255,255,0.35)');
  poly(c, [[178, 408], [222, 408], [214, 446], [186, 446]], '#c96f4a');
  rect(c, 174, 398, 52, 12, '#a85638');
  if (!v) rect(c, 184, 422, 32, 7, '#ffd23f'); // pot stripe [diff]
  leafSprig(c, 200, 400, 1.15);
  flower(c, 200, 366, 11, '#ff8fab');
}

function drawMarket(c, v) {
  gradient(c, 0, 0, PANEL_W, PANEL_H, [[0, '#1b1740'], [0.55, '#3d2a63'], [0.8, '#6b3a63'], [1, '#2a2148']]);
  sparkleStars(c, 202, PANEL_W, 210, 80);
  circle(c, 548, 52, 22, '#ffeec2');
  circle(c, 560, 44, 19, '#241b4d');
  // Ferris wheel silhouette; one cabin changes colour. [diff]
  c.strokeStyle = 'rgba(190,170,235,0.65)'; c.lineWidth = 3;
  c.beginPath(); c.arc(498, 168, 82, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(498, 168, 58, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    const x = 498 + Math.cos(a) * 82, y = 168 + Math.sin(a) * 82;
    line(c, 498, 168, x, y, 'rgba(190,170,235,0.5)', 2.2);
    const cabin = i === 6 ? (v ? '#2ec4b6' : '#e4572e') : ['#f2b33d', '#ff8fab', '#4cc9f0', '#b388ff'][i % 4];
    roundRect(c, x - 11, y - 4, 22, 17, 5, cabin);
    circle(c, x, y + 4, 3, '#fff3d6');
  }
  line(c, 498, 168, 458, 300, 'rgba(190,170,235,0.6)', 4);
  line(c, 498, 168, 538, 300, 'rgba(190,170,235,0.6)', 4);
  circle(c, 498, 168, 9, '#ffd23f');
  // Rooftops and a chimney; its smoke puff is new on the right. [diff]
  poly(c, [[0, 210], [90, 158], [190, 210], [190, 300], [0, 300]], '#2e2652');
  poly(c, [[180, 196], [290, 146], [400, 196], [400, 300], [180, 300]], '#362c5e');
  rect(c, 218, 128, 20, 42, '#4a3a6b');
  if (v) { circle(c, 228, 112, 13, 'rgba(220,215,240,0.75)'); circle(c, 244, 96, 17, 'rgba(220,215,240,0.55)'); }
  // A lit attic window goes dark. [diff]
  roundRect(c, 330, 196, 22, 28, 9, v ? '#2c3556' : '#ffd873');
  line(c, 341, 196, 341, 224, 'rgba(90,60,30,0.6)', 1.6);
  roundRect(c, 84, 220, 20, 26, 8, '#ffd873');
  roundRect(c, 130, 232, 18, 24, 8, '#33415e');
  // String lights; one bulb changes colour. [diff]
  stringLights(c, 6, 96, 300, 70, 66, 11, ['#ffd23f', '#ff8fab', '#4cc9f0', '#b388ff'], 12);
  if (v) { glow(c, 152, 118, 24, 'rgba(46,196,182,0.5)'); circle(c, 152, 118, 7, '#2ec4b6'); }
  stringLights(c, 300, 70, 470, 104, 52, 8, ['#ff9f68', '#ffd23f', '#ff8fab'], 21);
  // Big paper lantern changes colour. [diff]
  line(c, 76, 62, 76, 92, '#2b2340', 2.4);
  lantern(c, 76, 124, 27, v ? '#b388ff' : '#e4572e');
  lantern(c, 540, 322, 17, '#f2b33d');
  // Centre sign: star on the left, crescent on the right. [diff]
  roundRect(c, 258, 128, 84, 46, 10, '#46315e');
  c.strokeStyle = '#f2b33d'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(258, 128, 84, 46, 10); c.stroke();
  if (!v) star(c, 300, 151, 16, '#ffd23f');
  else { circle(c, 300, 151, 14, '#ffd23f'); circle(c, 308, 145, 12, '#46315e'); }
  line(c, 282, 128, 272, 104, '#2b2340', 2.4);
  line(c, 318, 128, 328, 104, '#2b2340', 2.4);
  // Ground and cobbles.
  rect(c, 0, 398, PANEL_W, 64, '#241c44');
  const rnd = seededRandom(41);
  for (let i = 0; i < 42; i++) ellipse(c, rnd() * PANEL_W, 408 + rnd() * 46, 15 + rnd() * 14, 5.5, 'rgba(150,135,200,0.22)');
  // Left stall; its awning stripes turn teal. [diff]
  rect(c, 36, 286, 178, 118, '#5d3d63');
  rect(c, 48, 316, 154, 62, '#3a2a52');
  for (let i = 0; i < 6; i++) {
    poly(c, [[28 + i * 32, 286], [60 + i * 32, 286], [52 + i * 32, 250], [36 + i * 32, 250]],
      i % 2 ? '#f6ead2' : (v ? '#2a9d8f' : '#d94f30'));
  }
  rect(c, 36, 378, 178, 12, '#7a4a2b');
  crate(c, 52, 404, 72, 40, ['#e4572e', '#f2b33d', '#ff8fab']);
  // Fruit crate: oranges become green apples. [diff]
  crate(c, 136, 404, 72, 40, v ? ['#7bc950', '#a8d98a', '#5da244'] : ['#f28c28', '#ffb35c', '#e4572e']);
  lantern(c, 66, 300, 10, '#ff8fab'); lantern(c, 188, 300, 10, '#4cc9f0');
  // Right stall; its curtain changes colour. [diff]
  rect(c, 386, 292, 168, 112, '#4a3a6b');
  rect(c, 398, 320, 144, 58, v ? '#7a2e4d' : '#274156');
  for (let i = 0; i < 6; i++) {
    poly(c, [[378 + i * 31, 292], [409 + i * 31, 292], [401 + i * 31, 258], [385 + i * 31, 258]],
      i % 2 ? '#f6ead2' : '#7b5ea7');
  }
  rect(c, 386, 378, 168, 12, '#7a4a2b');
  for (let i = 0; i < 5; i++) {
    const x = 412 + i * 28;
    roundRect(c, x, 336, 18, 30, 5, ['#e4572e', '#f2b33d', '#2ec4b6', '#ff8fab', '#4cc9f0'][i]);
    rect(c, x + 5, 330, 8, 7, '#d9c9a8');
  }
  crate(c, 404, 408, 66, 38, ['#b388ff', '#ff8fab', '#ffd23f']);
  crate(c, 482, 408, 66, 38, ['#4cc9f0', '#2ec4b6', '#f6ead2']);
  // Market umbrella changes colour. [diff]
  line(c, 292, 404, 292, 308, '#6b4630', 4);
  c.beginPath(); c.arc(292, 310, 58, Math.PI, 0); c.closePath();
  c.fillStyle = v ? '#2a9d8f' : '#e88ca0'; c.fill();
  for (let i = -2; i <= 2; i++) curve(c, 292, 254, 292 + i * 22, 282, 292 + i * 28, 310, 'rgba(255,255,255,0.45)', 2.4);
  circle(c, 292, 248, 5, '#ffd23f');
  // Drum under the umbrella changes colour. [diff]
  ellipse(c, 292, 398, 30, 10, '#f6ead2');
  rect(c, 262, 398, 60, 34, v ? '#4cc9f0' : '#d94f30');
  ellipse(c, 292, 432, 30, 9, 'rgba(0,0,0,0.25)');
  line(c, 262, 406, 292, 424, '#f6ead2', 2.4); line(c, 322, 406, 292, 424, '#f6ead2', 2.4);
  line(c, 262, 424, 292, 406, '#f6ead2', 2.4); line(c, 322, 424, 292, 406, '#f6ead2', 2.4);
  line(c, 268, 386, 288, 398, '#d9c9a8', 3.4); line(c, 316, 386, 298, 398, '#d9c9a8', 3.4);
  // A balloon appears on the right. [diff]
  if (v) {
    curve(c, 352, 330, 346, 300, 352, 272, 'rgba(240,235,255,0.8)', 1.8);
    ellipse(c, 352, 244, 21, 27, '#ff5d8f');
    ellipse(c, 344, 234, 6, 10, 'rgba(255,255,255,0.55)', -0.4);
    poly(c, [[347, 270], [357, 270], [352, 278]], '#d94f7a');
  }
  cat(c, 238, 452, 0.85, '#241f3d', '#ffd23f');
}

export const SCENES = [
  {
    id: 'harbor', name: 'Lantern Harbor', place: 'Level 1 · Dusk at the quay',
    seconds: 150, draw: drawHarbor,
    diffs: [
      { x: 512, y: 58, r: 34, label: 'The moon filled in' },
      { x: 118, y: 66, r: 26, label: 'A bold star went missing' },
      { x: 244, y: 50, r: 34, label: 'The cloud grew a puff' },
      { x: 362, y: 112, r: 28, label: 'A third bird joined' },
      { x: 514, y: 168, r: 34, label: 'The lighthouse lamp went dark' },
      { x: 86, y: 282, r: 28, label: 'A parlour window went dark' },
      { x: 154, y: 198, r: 30, label: 'The middle lantern turned teal' },
      { x: 286, y: 338, r: 40, label: 'The big sail changed colour' },
      { x: 368, y: 420, r: 30, label: 'The buoy changed colour' },
      { x: 450, y: 418, r: 34, label: 'The harbour cat lost its bell' },
    ],
  },
  {
    id: 'garden', name: 'Clockwork Garden', place: 'Level 2 · Inside the glasshouse',
    seconds: 165, draw: drawGarden,
    diffs: [
      { x: 84, y: 72, r: 52, label: 'The sun lost two rays' },
      { x: 178, y: 118, r: 28, label: 'A bird slipped in' },
      { x: 298, y: 182, r: 40, label: 'The clock tells another time' },
      { x: 440, y: 158, r: 34, label: 'A butterfly fluttered off' },
      { x: 168, y: 196, r: 34, label: 'The bee lost a stripe' },
      { x: 500, y: 262, r: 52, label: 'The apples vanished' },
      { x: 298, y: 338, r: 30, label: 'The fountain orb changed colour' },
      { x: 108, y: 354, r: 36, label: 'The hero flower turned blue' },
      { x: 200, y: 426, r: 34, label: 'The pot lost its stripe' },
      { x: 398, y: 412, r: 44, label: 'The watering can turned red' },
      { x: 500, y: 414, r: 38, label: 'The mushroom lost spots' },
    ],
  },
  {
    id: 'market', name: 'Starlight Market', place: 'Level 3 · After dark, last stalls',
    seconds: 180, draw: drawMarket,
    diffs: [
      { x: 76, y: 124, r: 40, label: 'The big lantern turned violet' },
      { x: 236, y: 104, r: 40, label: 'Chimney smoke appeared' },
      { x: 152, y: 118, r: 28, label: 'One string bulb turned teal' },
      { x: 300, y: 151, r: 36, label: 'The sign swapped star for moon' },
      { x: 341, y: 210, r: 30, label: 'An attic window went dark' },
      { x: 530, y: 98, r: 34, label: 'A ferris cabin changed colour' },
      { x: 124, y: 268, r: 48, label: 'The awning stripes turned teal' },
      { x: 292, y: 284, r: 54, label: 'The umbrella changed colour' },
      { x: 352, y: 248, r: 40, label: 'A balloon appeared' },
      { x: 470, y: 350, r: 48, label: 'The stall curtain changed colour' },
      { x: 172, y: 404, r: 42, label: 'Oranges became green apples' },
      { x: 292, y: 414, r: 42, label: 'The drum turned blue' },
    ],
  },
];
