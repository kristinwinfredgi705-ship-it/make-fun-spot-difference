// paint.js — every picture in Twin Lanterns is drawn here, shape by shape.
// A scene is a list of elements; each element names a painter below and
// carries its place, size, colour and a small "detail" number. The right
// panel repaints the same list with a few elements changed, and those
// changes are the differences the player hunts.

export const PALETTES = [
  ['#e4572e', '#f2a03d', '#f7d154', '#7fb069', '#2a9d8f', '#4361ee', '#9b5de5', '#ef476f'],
  ['#d1495b', '#eda83a', '#66a182', '#30638e', '#8e6cc8', '#f4f1de', '#e07a5f', '#3d405b'],
  ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#073b4c', '#f78c6b', '#a7c957', '#bc6c25'],
];

const INK = 'rgba(38,32,54,0.85)';

function shape(ctx, fill, path) {
  ctx.beginPath();
  path();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();
}
function circle(ctx, x, y, r, fill) {
  shape(ctx, fill, () => ctx.arc(x, y, r, 0, Math.PI * 2));
}
function ellipse(ctx, x, y, rx, ry, fill) {
  shape(ctx, fill, () => ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2));
}
function rect(ctx, x, y, w, h, fill, r = 3) {
  shape(ctx, fill, () => ctx.roundRect(x, y, w, h, r));
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  shape(ctx, fill, () => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); });
}
function line(ctx, x1, y1, x2, y2, color, w = 2.4) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineWidth = w; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.stroke();
}
function starPath(ctx, x, y, r, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// Each painter draws centred on (0,0) inside a box about 60x60, scaled by
// the element's size. `d` is the detail variant (0..3): windows lit or dark,
// a flag flying or not, stripes, spots — the small things that can change.
export const PAINTERS = {
  sun(ctx, c, d) {
    ctx.save();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(ctx, Math.cos(a) * 20, Math.sin(a) * 20, Math.cos(a) * 29, Math.sin(a) * 29, '#f2a03d', 4);
    }
    circle(ctx, 0, 0, 19, '#ffd166');
    circle(ctx, -6, -3, 2.4, INK); circle(ctx, 6, -3, 2.4, INK);
    ctx.beginPath(); ctx.arc(0, 3, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    if (d === 1) { circle(ctx, -12, 5, 4, 'rgba(239,71,111,0.55)'); circle(ctx, 12, 5, 4, 'rgba(239,71,111,0.55)'); }
    ctx.restore();
  },
  moon(ctx, c, d) {
    ctx.save();
    shape(ctx, '#f7ead7', () => {
      ctx.arc(0, 0, 20, Math.PI * 0.35, Math.PI * 1.65);
      ctx.arc(11, 0, 16, Math.PI * 1.5, Math.PI * 0.5, true);
      ctx.closePath();
    });
    if (d !== 2) { starPath(ctx, 16, -12, 7); ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke(); }
    ctx.restore();
  },
  cloud(ctx, c, d) {
    const fill = d === 3 ? '#cfd8e3' : '#ffffff';
    ellipse(ctx, -14, 6, 17, 11, fill);
    ellipse(ctx, 4, -3, 20, 15, fill);
    ellipse(ctx, 18, 7, 15, 10, fill);
    rect(ctx, -24, 4, 52, 12, fill, 6);
    if (d === 1) for (let i = -1; i <= 1; i++) line(ctx, i * 13, 22, i * 13 - 4, 32, '#4361ee', 2.6);
  },
  bird(ctx, c, d) {
    ellipse(ctx, 0, 2, 15, 11, c);
    circle(ctx, 12, -7, 8, c);
    tri(ctx, 19, -9, 29, -5, 19, -2, '#f2a03d');
    circle(ctx, 14, -9, 2, INK);
    ellipse(ctx, -3, 1, 9, 6, 'rgba(255,255,255,0.35)');
    line(ctx, -13, 0, -24, -7, c, 5); line(ctx, -13, 4, -23, 7, c, 5);
    line(ctx, -2, 13, -2, 19, INK, 2); line(ctx, 5, 13, 5, 19, INK, 2);
    if (d === 1) { circle(ctx, 7, -15, 5.2, '#ef476f'); circle(ctx, 15, -16, 5.2, '#ef476f'); circle(ctx, 11, -15, 2.6, '#ffd166'); }
  },
  pine(ctx, c, d) {
    rect(ctx, -3, 14, 7, 14, '#7f4f24', 2);
    tri(ctx, 0, -34, -17, -8, 17, -8, c);
    tri(ctx, 0, -22, -21, 4, 21, 4, c);
    tri(ctx, 0, -9, -24, 18, 24, 18, c);
    if (d === 1) { circle(ctx, -8, 2, 3.4, '#ef476f'); circle(ctx, 9, 10, 3.4, '#ffd166'); circle(ctx, 0, -14, 3.4, '#4361ee'); }
    if (d === 2) { ellipse(ctx, 0, -30, 9, 5, '#ffffff'); ellipse(ctx, -10, 6, 11, 5, '#ffffff'); }
  },
  roundTree(ctx, c, d) {
    rect(ctx, -3.5, 8, 7, 20, '#7f4f24', 2);
    circle(ctx, 0, -14, 19, c);
    circle(ctx, -16, -2, 13, c);
    circle(ctx, 16, -2, 13, c);
    if (d === 1) { circle(ctx, -10, -16, 3.6, '#e4572e'); circle(ctx, 8, -8, 3.6, '#e4572e'); circle(ctx, 2, -24, 3.6, '#e4572e'); circle(ctx, 14, 2, 3.6, '#e4572e'); }
    if (d === 2) { circle(ctx, -6, -10, 3, '#ffd166'); circle(ctx, 10, -18, 3, '#ffd166'); }
  },
  house(ctx, c, d) {
    rect(ctx, -22, -4, 44, 32, '#fdf0d5', 2);
    tri(ctx, -27, -4, 0, -28, 27, -4, c);
    rect(ctx, -6, 8, 12, 20, '#7f4f24', 2);
    circle(ctx, 3, 18, 1.8, '#ffd166');
    const win = d === 2 ? '#3d405b' : '#ffd166';
    rect(ctx, -18, 3, 9, 9, win, 1); rect(ctx, 9, 3, 9, 9, win, 1);
    if (d === 1) { rect(ctx, 12, -26, 7, 14, '#b08968', 1); ellipse(ctx, 16, -32, 6, 4.5, 'rgba(255,255,255,0.85)'); ellipse(ctx, 21, -39, 8, 5.5, 'rgba(255,255,255,0.7)'); }
  },
  lighthouse(ctx, c, d) {
    tri(ctx, -13, 30, -8, -22, 8, -22, '#ffffff');
    tri(ctx, 13, 30, 8, -22, -8, -22, '#ffffff');
    rect(ctx, -10.5, -8, 21, 9, c, 0);
    rect(ctx, -12, 12, 24, 9, c, 0);
    rect(ctx, -9, -32, 18, 11, d === 2 ? '#3d405b' : '#ffd166', 2);
    tri(ctx, -12, -32, 0, -43, 12, -32, c);
    if (d === 1) { ctx.save(); ctx.globalAlpha = 0.35; tri(ctx, 9, -27, 46, -38, 46, -14, '#ffd166'); ctx.restore(); }
  },
  boat(ctx, c, d) {
    tri(ctx, 0, -34, 0, 2, 24, 2, '#ffffff');
    tri(ctx, -3, -26, -3, 2, -19, 2, '#f4f1de');
    line(ctx, 0, -36, 0, 8, '#7f4f24', 3);
    shape(ctx, c, () => { ctx.moveTo(-27, 6); ctx.lineTo(27, 6); ctx.lineTo(18, 22); ctx.lineTo(-18, 22); ctx.closePath(); });
    rect(ctx, -27, 3, 54, 5, '#7f4f24', 2);
    if (d === 1) tri(ctx, 0, -36, 13, -31, 0, -26, '#ef476f');
    if (d === 2) { circle(ctx, -10, 14, 3.4, '#ffffff'); circle(ctx, 8, 14, 3.4, '#ffffff'); }
  },
  lantern(ctx, c, d) {
    line(ctx, 0, -30, 0, -16, INK, 2);
    ellipse(ctx, 0, 0, 17, 20, c);
    ctx.save(); ctx.globalAlpha = 0.35; ellipse(ctx, 0, 0, 8, 19, '#ffffff'); ctx.restore();
    rect(ctx, -7, -21, 14, 5, '#7f4f24', 1);
    rect(ctx, -7, 16, 14, 5, '#7f4f24', 1);
    if (d === 1) { line(ctx, 0, 21, 0, 30, '#e4572e', 3); circle(ctx, 0, 32, 3, '#ffd166'); }
    if (d === 2) { starPath(ctx, 0, 0, 8); ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke(); }
  },
  stall(ctx, c, d) {
    rect(ctx, -24, 2, 48, 24, '#b08968', 2);
    rect(ctx, -24, -2, 48, 7, '#7f4f24', 2);
    for (let i = 0; i < 4; i++) rect(ctx, -27 + i * 13.5, -24, 13.5, 15, i % 2 ? '#ffffff' : c, 0);
    tri(ctx, -27, -9, 27, -9, 27, -24, 'rgba(0,0,0,0)');
    line(ctx, -27, -24, 27, -24, INK, 2.4); line(ctx, -27, -9, 27, -9, INK, 2.4);
    const goods = ['#e4572e', '#f7d154', '#7fb069', '#ef476f'];
    for (let i = 0; i < 4; i++) circle(ctx, -16 + i * 11, -6, 5, goods[(i + d) % 4]);
    if (d === 1) { rect(ctx, -10, 10, 20, 11, '#fdf0d5', 1); circle(ctx, 0, 15.5, 3.4, c); }
  },
  cat(ctx, c, d) {
    ellipse(ctx, 0, 10, 17, 13, c);
    circle(ctx, -11, -8, 12, c);
    tri(ctx, -21, -15, -19, -27, -11, -18, c);
    tri(ctx, -6, -19, -1, -28, 1, -16, c);
    circle(ctx, -15, -9, 2, INK); circle(ctx, -7, -9, 2, INK);
    tri(ctx, -12, -4, -9, -4, -10.5, -1.5, '#ef476f');
    ctx.beginPath(); ctx.arc(16, 16, 12, Math.PI * 1.1, Math.PI * 1.9);
    ctx.lineWidth = 6; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.stroke();
    if (d === 1) { line(ctx, -4, 2, -4, 12, 'rgba(38,32,54,0.5)', 3); line(ctx, 4, 2, 4, 12, 'rgba(38,32,54,0.5)', 3); }
    if (d === 2) { circle(ctx, -11, 4, 4, '#ef476f'); line(ctx, -11, 8, -11, 13, '#ef476f', 3); }
  },
  flower(ctx, c, d) {
    line(ctx, 0, 6, 0, 28, '#2a9d8f', 3.4);
    ellipse(ctx, -8, 18, 8, 4, '#7fb069');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, Math.cos(a) * 10, -6 + Math.sin(a) * 10, 8, c);
    }
    circle(ctx, 0, -6, 7, '#ffd166');
    if (d === 1) {
      circle(ctx, -2.6, -8, 2, INK); circle(ctx, 2.6, -8, 2, INK);
      ctx.beginPath(); ctx.arc(0, -5, 3.4, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
    }
  },
  lamp(ctx, c, d) {
    line(ctx, 0, 30, 0, -14, '#3d405b', 4);
    rect(ctx, -8, 28, 16, 5, '#3d405b', 2);
    circle(ctx, 0, -20, 10, d === 2 ? '#8d99ae' : '#ffd166');
    tri(ctx, -13, -27, 0, -37, 13, -27, c);
    if (d === 1) { ctx.save(); ctx.globalAlpha = 0.28; circle(ctx, 0, -20, 19, '#ffd166'); ctx.restore(); }
  },
  balloon(ctx, c, d) {
    ellipse(ctx, 0, -12, 17, 21, c);
    ctx.save(); ctx.globalAlpha = 0.3; ellipse(ctx, -6, -20, 6, 10, '#ffffff'); ctx.restore();
    tri(ctx, -4, 8, 4, 8, 0, 14, c);
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(7, 22, 0, 32);
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    if (d === 1) { starPath(ctx, 3, -10, 8); ctx.fillStyle = '#ffffff'; ctx.fill(); }
    if (d === 2) { rect(ctx, -17, -16, 34, 7, 'rgba(255,255,255,0.75)', 0); }
  },
  kite(ctx, c, d) {
    shape(ctx, c, () => { ctx.moveTo(0, -26); ctx.lineTo(17, -4); ctx.lineTo(0, 22); ctx.lineTo(-17, -4); ctx.closePath(); });
    line(ctx, 0, -26, 0, 22, 'rgba(255,255,255,0.7)', 2);
    line(ctx, -17, -4, 17, -4, 'rgba(255,255,255,0.7)', 2);
    ctx.beginPath(); ctx.moveTo(0, 22); ctx.quadraticCurveTo(-9, 32, 2, 40);
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    if (d !== 2) { tri(ctx, -6, 30, 3, 28, -2, 36, '#ffd166'); tri(ctx, -3, 38, 6, 36, 1, 44, '#ef476f'); }
  },
  umbrella(ctx, c, d) {
    shape(ctx, c, () => { ctx.arc(0, 2, 27, Math.PI, 0); ctx.quadraticCurveTo(18, -6, 9, 2); ctx.quadraticCurveTo(0, -6, -9, 2); ctx.quadraticCurveTo(-18, -6, -27, 2); ctx.closePath(); });
    line(ctx, 0, -25, 0, -31, INK, 2.6);
    line(ctx, 0, 2, 0, 24, '#7f4f24', 3.4);
    ctx.beginPath(); ctx.arc(5, 24, 5, Math.PI, 0, true);
    ctx.lineWidth = 3.4; ctx.strokeStyle = '#7f4f24'; ctx.stroke();
    if (d === 1) { circle(ctx, -14, -12, 4, 'rgba(255,255,255,0.8)'); circle(ctx, 10, -17, 4, 'rgba(255,255,255,0.8)'); circle(ctx, 0, -6, 4, 'rgba(255,255,255,0.8)'); }
  },
  barrel(ctx, c, d) {
    shape(ctx, c, () => { ctx.moveTo(-15, -20); ctx.quadraticCurveTo(-20, 0, -15, 22); ctx.lineTo(15, 22); ctx.quadraticCurveTo(20, 0, 15, -20); ctx.closePath(); });
    ellipse(ctx, 0, -20, 15, 5, '#d8b48f');
    line(ctx, -18, -8, 18, -8, '#7f4f24', 4); line(ctx, -18, 11, 18, 11, '#7f4f24', 4);
    if (d === 1) { circle(ctx, -6, -25, 6, '#e4572e'); circle(ctx, 5, -26, 6, '#f2a03d'); circle(ctx, 0, -31, 6, '#ef476f'); }
  },
  mushroom(ctx, c, d) {
    shape(ctx, '#fdf0d5', () => { ctx.moveTo(-8, 24); ctx.lineTo(-6, 2); ctx.lineTo(6, 2); ctx.lineTo(8, 24); ctx.closePath(); });
    shape(ctx, c, () => { ctx.arc(0, 4, 24, Math.PI, 0); ctx.quadraticCurveTo(0, 12, -24, 4); ctx.closePath(); });
    if (d !== 2) { circle(ctx, -11, -9, 4.5, '#ffffff'); circle(ctx, 8, -14, 5.5, '#ffffff'); circle(ctx, 14, -3, 3.6, '#ffffff'); }
    circle(ctx, -3, 13, 1.8, INK); circle(ctx, 3, 13, 1.8, INK);
  },
  pumpkin(ctx, c, d) {
    ellipse(ctx, 0, 4, 22, 18, c);
    ellipse(ctx, 0, 4, 12, 18, 'rgba(255,255,255,0.14)');
    rect(ctx, -3, -20, 7, 9, '#2a9d8f', 2);
    if (d === 1) {
      tri(ctx, -12, -2, -5, -2, -8.5, -9, '#3d405b');
      tri(ctx, 5, -2, 12, -2, 8.5, -9, '#3d405b');
      shape(ctx, '#3d405b', () => { ctx.moveTo(-11, 9); ctx.quadraticCurveTo(0, 17, 11, 9); ctx.quadraticCurveTo(0, 12, -11, 9); ctx.closePath(); });
    }
  },
  train(ctx, c, d) {
    rect(ctx, -34, -14, 52, 26, c, 4);
    rect(ctx, 12, -26, 22, 38, c, 4);
    rect(ctx, 16, -21, 13, 12, '#bde0fe', 2);
    rect(ctx, -30, -30, 10, 17, '#3d405b', 2);
    if (d === 1) { ellipse(ctx, -25, -38, 8, 6, 'rgba(255,255,255,0.9)'); ellipse(ctx, -14, -45, 10, 7, 'rgba(255,255,255,0.75)'); }
    circle(ctx, -20, 16, 8, '#3d405b'); circle(ctx, 4, 16, 8, '#3d405b'); circle(ctx, 24, 16, 8, '#3d405b');
    circle(ctx, -20, 16, 3, '#ffd166'); circle(ctx, 4, 16, 3, '#ffd166'); circle(ctx, 24, 16, 3, '#ffd166');
    if (d === 2) starPath(ctx, -12, -1, 8), ctx.fillStyle = '#ffd166', ctx.fill();
  },
  clockTower(ctx, c, d) {
    rect(ctx, -15, -6, 30, 44, '#e8dcc8', 2);
    tri(ctx, -19, -6, 0, -30, 19, -6, c);
    circle(ctx, 0, 8, 11, '#ffffff');
    line(ctx, 0, 8, 0, 0, INK, 2.6);
    line(ctx, 0, 8, d === 2 ? -7 : 7, 11, INK, 2.6);
    rect(ctx, -5, 24, 10, 14, '#7f4f24', 4);
    if (d === 1) { line(ctx, 0, -30, 0, -40, INK, 2); tri(ctx, 0, -40, 12, -36, 0, -32, '#ef476f'); }
  },
  ferris(ctx, c, d) {
    ctx.beginPath(); ctx.arc(0, -8, 30, 0, Math.PI * 2);
    ctx.lineWidth = 3.4; ctx.strokeStyle = c; ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      const x = Math.cos(a) * 30, y = -8 + Math.sin(a) * 30;
      line(ctx, 0, -8, x, y, c, 1.8);
      if (!(d === 2 && i === 3)) rect(ctx, x - 6, y - 2, 12, 10, PALETTES[0][i % 8], 3);
    }
    circle(ctx, 0, -8, 5, '#ffd166');
    line(ctx, 0, -8, -16, 34, '#3d405b', 4); line(ctx, 0, -8, 16, 34, '#3d405b', 4);
  },
  snowman(ctx, c, d) {
    circle(ctx, 0, 16, 17, '#ffffff');
    circle(ctx, 0, -8, 12, '#ffffff');
    tri(ctx, 0, -8, 15, -5, 0, -3, '#f2a03d');
    circle(ctx, -4, -12, 1.8, INK); circle(ctx, 4, -12, 1.8, INK);
    rect(ctx, -11, -24, 22, 5, '#3d405b', 2);
    rect(ctx, -7, -36, 14, 13, '#3d405b', 2);
    rect(ctx, -9, 0, 18, 6, c, 3);
    line(ctx, -13, 8, -27, -4, '#7f4f24', 3.4);
    if (d !== 2) line(ctx, 13, 8, 27, -6, '#7f4f24', 3.4);
    circle(ctx, 0, 13, 2.2, INK); circle(ctx, 0, 20, 2.2, INK);
  },
  sign(ctx, c, d) {
    rect(ctx, -3, -4, 6, 34, '#7f4f24', 2);
    shape(ctx, c, () => { ctx.moveTo(-22, -24); ctx.lineTo(14, -24); ctx.lineTo(24, -15); ctx.lineTo(14, -6); ctx.lineTo(-22, -6); ctx.closePath(); });
    if (d === 1) { starPath(ctx, -6, -15, 7.5); ctx.fillStyle = '#ffffff'; ctx.fill(); }
    else { line(ctx, -15, -15, 8, -15, '#ffffff', 3.4); }
  },
  wave(ctx, c, d) {
    ctx.beginPath();
    ctx.moveTo(-30, 8);
    ctx.quadraticCurveTo(-15, -12, 0, 6);
    ctx.quadraticCurveTo(15, -12, 30, 8);
    ctx.lineTo(30, 16); ctx.lineTo(-30, 16); ctx.closePath();
    ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    circle(ctx, -14, -4, 4, '#ffffff'); circle(ctx, 13, -5, 4.6, '#ffffff');
    if (d === 1) { circle(ctx, 0, 2, 3.4, '#ffffff'); }
  },
  star(ctx, c, d) {
    starPath(ctx, 0, 0, d === 2 ? 11 : 17);
    ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    circle(ctx, -3, -2, 1.7, INK); circle(ctx, 3, -2, 1.7, INK);
  },
  gift(ctx, c, d) {
    rect(ctx, -18, -8, 36, 30, c, 2);
    rect(ctx, -21, -16, 42, 10, c, 2);
    rect(ctx, -4, -16, 8, 38, '#ffd166', 0);
    ellipse(ctx, -8, -22, 8, 5, '#ffd166');
    ellipse(ctx, 8, -22, 8, 5, '#ffd166');
    if (d === 2) { circle(ctx, 0, -22, 6, '#ef476f'); circle(ctx, 0, -22, 2.4, '#ffd166'); }
  },
  teapot(ctx, c, d) {
    ellipse(ctx, 0, 6, 22, 16, c);
    shape(ctx, c, () => { ctx.moveTo(-19, 0); ctx.lineTo(-32, -12); ctx.lineTo(-26, 4); ctx.closePath(); });
    ctx.beginPath(); ctx.arc(24, 4, 10, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.lineWidth = 5; ctx.strokeStyle = c; ctx.stroke();
    ellipse(ctx, 0, -10, 11, 5, c);
    circle(ctx, 0, -16, 4, '#ffd166');
    if (d === 1) { circle(ctx, -8, 6, 3.4, '#ffffff'); circle(ctx, 6, 10, 3.4, '#ffffff'); circle(ctx, 2, 0, 3.4, '#ffffff'); }
    if (d === 2) { ctx.beginPath(); ctx.moveTo(0, -24); ctx.quadraticCurveTo(6, -32, 0, -40); ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(120,130,150,0.8)'; ctx.stroke(); }
  },
};

// Draw one element at panel-local coordinates (panel is 560x420).
export function drawElement(ctx, el, palette) {
  const painter = PAINTERS[el.kind];
  if (!painter) return;
  ctx.save();
  ctx.translate(el.x, el.y);
  if (el.flip) ctx.scale(-1, 1);
  ctx.scale(el.s, el.s);
  painter(ctx, palette[el.c % palette.length], el.d || 0);
  ctx.restore();
}

// Soft ground shadow so elements sit in the scene instead of floating.
export function drawShadow(ctx, el) {
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.beginPath();
  ctx.ellipse(el.x, el.y + 30 * el.s, 26 * el.s, 6 * el.s, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#262036';
  ctx.fill();
  ctx.restore();
}
