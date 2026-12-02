// All canvas drawing for Moonfurrow Acres: garden, HUD, calendar, overlays.
// Written fresh for this entry.
import { CROPS, CROP_ORDER, SEASONS, COLS, ROWS, PALETTE, LAYOUT, bedRect, seasonOf, dayInSeason } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = '700', align = 'left', font = 'system-ui, sans-serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function coinIcon(ctx, x, y, r) {
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98a00';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#7a5200';
  ctx.font = `700 ${Math.round(r * 1.1)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('C', x, y + 1);
}

export function drawWeatherIcon(ctx, x, y, id, s = 10) {
  if (id === 'sunny') {
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.arc(x, y, s * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * s * 0.75, y + Math.sin(a) * s * 0.75);
      ctx.lineTo(x + Math.cos(a) * s * 1.05, y + Math.sin(a) * s * 1.05);
      ctx.stroke();
    }
  } else if (id === 'cloudy') {
    ctx.fillStyle = '#eef3f6';
    ctx.beginPath();
    ctx.arc(x - s * 0.4, y + s * 0.15, s * 0.45, 0, Math.PI * 2);
    ctx.arc(x + s * 0.1, y - s * 0.15, s * 0.55, 0, Math.PI * 2);
    ctx.arc(x + s * 0.55, y + s * 0.15, s * 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#cfd8e3';
    ctx.beginPath();
    ctx.arc(x - s * 0.35, y, s * 0.45, 0, Math.PI * 2);
    ctx.arc(x + s * 0.2, y - s * 0.2, s * 0.5, 0, Math.PI * 2);
    ctx.arc(x + s * 0.55, y, s * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a86ff';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * s * 0.45, y + s * 0.45);
      ctx.lineTo(x + i * s * 0.45 - s * 0.15, y + s * 0.85);
      ctx.stroke();
    }
  }
}

// A crop drawn at growth stage 0..3 (0 seed, 1 sprout, 2 growing, 3 mature).
export function drawCrop(ctx, cx, baseY, cropId, stage, scale = 1, wilted = false) {
  const def = CROPS[cropId];
  const s = scale;
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    ctx.fillStyle = wilted ? '#8a8a7a' : '#e8d8a8';
    for (const [dx, dy] of [[-8, -4], [6, -8], [0, 2]]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, dy * s, 4 * s, 3 * s, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  const stemH = (stage === 1 ? 22 : stage === 2 ? 40 : 52) * s;
  const leafColor = wilted ? '#8a8a7a' : def.leaf;
  ctx.strokeStyle = wilted ? '#7a7a6a' : '#2f7d4f';
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(6 * s, -stemH * 0.6, wilted ? 14 * s : 2 * s, -stemH);
  ctx.stroke();
  // leaves
  ctx.fillStyle = leafColor;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(dir * 12 * s, -stemH * 0.45, 12 * s, 6 * s, dir * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 2) {
    // bud
    ctx.fillStyle = wilted ? '#9a9a8a' : def.petal;
    ctx.beginPath();
    ctx.arc(2 * s, -stemH - 4 * s, 7 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    if (cropId === 'goldpumpkin') {
      ctx.fillStyle = wilted ? '#9a8a7a' : def.color;
      ctx.beginPath();
      ctx.ellipse(2 * s, -stemH - 8 * s, 20 * s, 16 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d97b00';
      ctx.lineWidth = 2 * s;
      for (const dx of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.moveTo((2 + dx) * s, -stemH - 22 * s);
        ctx.quadraticCurveTo((2 + dx * 1.4) * s, -stemH - 8 * s, (2 + dx) * s, -stemH + 6 * s);
        ctx.stroke();
      }
      ctx.fillStyle = '#2f7d4f';
      ctx.fillRect(-2 * s, -stemH - 28 * s, 5 * s, 8 * s);
    } else if (cropId === 'moonberry') {
      for (const [dx, dy, r] of [[-10, -stemH - 6, 8], [8, -stemH - 12, 9], [0, -stemH - 20, 8]]) {
        ctx.fillStyle = wilted ? '#8a8a9a' : def.color;
        ctx.beginPath();
        ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc((dx - 3) * s, (dy - 3) * s, 2.5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // sunpetal flower: 6 petals + centre
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.fillStyle = wilted ? '#9a9a8a' : def.petal;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 11 * s, -stemH - 6 * s + Math.sin(a) * 11 * s, 8 * s, 5 * s, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = wilted ? '#8a8a7a' : def.color;
      ctx.beginPath();
      ctx.arc(0, -stemH - 6 * s, 8 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3a86ff';
  rr(ctx, -16, -14, 26, 22, 5);
  ctx.fill();
  ctx.strokeStyle = '#2b5cb8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10, -8);
  ctx.lineTo(26, -16);
  ctx.stroke();
  ctx.fillStyle = '#7db4ff';
  ctx.beginPath();
  ctx.arc(28, -17, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b5cb8';
  ctx.beginPath();
  ctx.arc(-20, -3, 9, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  // water drops
  ctx.fillStyle = '#7db4ff';
  for (const [dx, dy] of [[30, -6], [36, 2], [28, 8]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBed(ctx, v, idx) {
  const col = idx % COLS;
  const row = Math.floor(idx / COLS);
  const r = bedRect(col, row);
  const plot = v.garden.plots[idx];
  const hovered = v.hover === idx;
  ctx.fillStyle = hovered ? '#a97a45' : PALETTE.soil;
  rr(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.soilDark;
  rr(ctx, r.x + 8, r.y + 8, r.w - 16, r.h - 16, 10);
  ctx.fill();
  // furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 14, r.y + 14 + i * 34);
    ctx.lineTo(r.x + r.w - 14, r.y + 14 + i * 34);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 58;
  if (plot.crop) {
    const def = CROPS[plot.crop.type];
    const stage = plot.crop.wilted ? 3 : Math.min(3, Math.floor((plot.crop.growth / def.grow) * 3));
    const shown = plot.crop.growth <= 0 ? 0 : Math.max(1, stage);
    drawCrop(ctx, cx, baseY, plot.crop.type, plot.crop.wilted ? 3 : shown, 1.15, plot.crop.wilted);
    if (plot.crop.wilted) {
      ctx.fillStyle = 'rgba(40,30,20,0.75)';
      rr(ctx, r.x + 46, r.y + 14, r.w - 92, 26, 8);
      ctx.fill();
      text(ctx, 'WILTED — click to clear', cx, r.y + 32, 13, '#ffd9c9', '700', 'center');
    } else if (v.garden.isMature(plot)) {
      ctx.fillStyle = 'rgba(255,183,3,0.92)';
      rr(ctx, r.x + 62, r.y + 14, r.w - 124, 26, 8);
      ctx.fill();
      text(ctx, 'READY!', cx, r.y + 32, 14, '#4a2c00', '800', 'center');
    } else {
      const pct = Math.round((plot.crop.growth / def.grow) * 100);
      text(ctx, `${def.name} · ${pct}%`, cx, r.y + 32, 13, '#ffe9b8', '700', 'center');
    }
    if (plot.pest) {
      // aphid with a warning bubble
      ctx.fillStyle = '#7ddb4a';
      ctx.beginPath();
      ctx.ellipse(r.x + r.w - 34, r.y + 46, 10, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2c2417';
      ctx.beginPath();
      ctx.arc(r.x + r.w - 40, r.y + 42, 2, 0, Math.PI * 2);
      ctx.arc(r.x + r.w - 28, r.y + 42, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e4572e';
      ctx.beginPath();
      ctx.arc(r.x + r.w - 30, r.y + 26, 11, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, '!', r.x + r.w - 30, r.y + 30, 14, '#fff', '800', 'center');
    }
  } else {
    text(ctx, 'empty bed', cx, r.y + 52, 14, 'rgba(255,240,210,0.55)', '600', 'center');
    text(ctx, 'plant a seed', cx, r.y + 74, 12, 'rgba(255,240,210,0.4)', '600', 'center');
  }
  // moisture bar
  const barX = r.x + 14, barY = r.y + r.h - 26, barW = r.w - 28, barH = 10;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, barX, barY, barW, barH, 5);
  ctx.fill();
  ctx.fillStyle = plot.moisture > 40 ? '#3a86ff' : plot.moisture > 0 ? '#ffb703' : '#e4572e';
  if (plot.moisture > 0) {
    rr(ctx, barX, barY, Math.max(10, (barW * plot.moisture) / 100), barH, 5);
    ctx.fill();
  }
  text(ctx, `water ${Math.round(plot.moisture)}%`, r.x + 14, r.y + r.h - 32, 11, '#cfe6ff', '600');
}

function drawTopBar(ctx, v) {
  const cal = v.calendar;
  const season = cal.season();
  const weather = cal.weatherToday();
  const g = ctx.createLinearGradient(0, 0, 0, 58);
  g.addColorStop(0, '#8ec9ee');
  g.addColorStop(1, '#bfe8ff');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 58);
  text(ctx, 'MOONFURROW ACRES', 24, 38, 26, '#23405c', '800');
  text(ctx, 'a tiny gardening year', 340, 37, 14, '#4a6b8a', '600');
  // day + season, centred; weather shown at a fixed spot to its right
  const label = `Day ${cal.day} of 28 · ${season.name} ${cal.dayInSeason()}/7`;
  text(ctx, label, 640, 30, 20, '#23405c', '700', 'center');
  drawWeatherIcon(ctx, 845, 24, weather.id, 11);
  text(ctx, weather.name, 868, 30, 14, '#23405c', '700');
  // coins
  coinIcon(ctx, 1006, 29, 13);
  text(ctx, `${v.garden.coins}`, 1026, 35, 22, '#7a5200', '800');
  // end day button
  const b = LAYOUT.endDayBtn;
  ctx.fillStyle = '#e4572e';
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  text(ctx, 'END DAY  ⏎', b.x + b.w / 2, b.y + 26, 17, '#fff', '800', 'center');
}

function drawCalendar(ctx, v) {
  const cal = v.calendar;
  const days = cal.seasonDayList();
  const season = cal.season();
  ctx.fillStyle = 'rgba(255,248,231,0.85)';
  rr(ctx, LAYOUT.calendar.x, LAYOUT.calendar.y, LAYOUT.calendar.w, LAYOUT.calendar.h, 10);
  ctx.fill();
  text(ctx, 'SEASON CALENDAR', 40, 93, 12, '#6b5b3e', '800');
  const cellW = 58, cellH = 30;
  let x = 190;
  for (const d of days) {
    const isToday = d === cal.day;
    const isPast = d < cal.day;
    ctx.fillStyle = isToday ? '#ffb703' : isPast ? '#e6dcc4' : '#fffdf6';
    rr(ctx, x, 72, cellW, cellH, 7);
    ctx.fill();
    if (isToday) {
      ctx.strokeStyle = '#c98a00';
      ctx.lineWidth = 2;
      rr(ctx, x, 72, cellW, cellH, 7);
      ctx.stroke();
    }
    const w = cal.weatherOn(d);
    drawWeatherIcon(ctx, x + 14, 87, w.id, 8);
    text(ctx, `${d}`, x + 34, 93, 14, isPast ? '#9a8a6a' : '#2c2417', '700', 'center');
    x += cellW + 8;
  }
  // season dots (no labels beneath — the strip is too short for them)
  let sx = 830;
  text(ctx, 'Seasons:', 760, 93, 12, '#6b5b3e', '700');
  SEASONS.forEach((s, i) => {
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(sx, 87, i === cal.seasonIndex() ? 10 : 7, 0, Math.PI * 2);
    ctx.fill();
    if (i === cal.seasonIndex()) {
      ctx.strokeStyle = '#2c2417';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    sx += 52;
  });
  const star = cal.starCrop();
  text(ctx, star ? `★ ${CROPS[star].name} pays 2× this season` : 'Winter: slow growth, no star crop', 1256, 93, 13, '#7a5200', '700', 'right');
}

function seedCard(ctx, v, cropId, y) {
  const p = LAYOUT.seedsPanel;
  const def = CROPS[cropId];
  const card = { x: p.x + 12, y, w: p.w - 24, h: 56 };
  const selected = v.tool === `seed:${cropId}`;
  ctx.fillStyle = selected ? '#fff3c4' : '#fffdf6';
  rr(ctx, card.x, card.y, card.w, card.h, 10);
  ctx.fill();
  ctx.strokeStyle = selected ? '#ffb703' : '#e0d3ae';
  ctx.lineWidth = selected ? 3 : 1.5;
  rr(ctx, card.x, card.y, card.w, card.h, 10);
  ctx.stroke();
  drawCrop(ctx, card.x + 30, card.y + 46, cropId, 1, 0.8);
  text(ctx, def.name, card.x + 52, card.y + 24, 16, '#2c2417', '700');
  text(ctx, def.blurb, card.x + 52, card.y + 43, 11, '#6b5b3e', '600');
  text(ctx, `×${v.garden.seeds[cropId]}`, card.x + card.w - 64, card.y + 25, 16, '#2c2417', '800', 'right');
  text(ctx, `sell ${def.sell}`, card.x + card.w - 64, card.y + 43, 11, '#7a5200', '700', 'right');
  // buy button
  const buy = { x: card.x + card.w - 52, y: card.y + 10, w: 40, h: 36 };
  ctx.fillStyle = v.garden.coins >= def.seed ? '#4da85c' : '#c9c2b2';
  rr(ctx, buy.x, buy.y, buy.w, buy.h, 8);
  ctx.fill();
  text(ctx, `+${def.seed}c`, buy.x + buy.w / 2, buy.y + 23, 12, '#fff', '800', 'center');
  return { card, buy };
}

function drawSidebar(ctx, v) {
  const p = LAYOUT.seedsPanel;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  rr(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.stroke();
  text(ctx, 'SEED POUCH — click to plant', p.x + 14, p.y + 22, 13, '#6b5b3e', '800');
  let y = p.y + 34;
  for (const id of CROP_ORDER) {
    const parts = seedCard(ctx, v, id, y);
    v._seedHits = v._seedHits || {};
    v._seedHits[id] = parts;
    y += 58;
  }
  // harvest panel
  const hp = LAYOUT.harvestPanel;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, hp.x, hp.y, hp.w, hp.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  rr(ctx, hp.x, hp.y, hp.w, hp.h, 12);
  ctx.stroke();
  text(ctx, 'HARVEST BASKET', hp.x + 14, hp.y + 22, 13, '#6b5b3e', '800');
  let hy = hp.y + 36;
  for (const id of CROP_ORDER) {
    const def = CROPS[id];
    drawCrop(ctx, hp.x + 30, hy + 30, id, 3, 0.55);
    text(ctx, def.name, hp.x + 52, hy + 20, 15, '#2c2417', '700');
    text(ctx, `×${v.garden.harvested[id]} harvested`, hp.x + 52, hy + 38, 11, '#6b5b3e', '600');
    text(ctx, `${def.sell}c each`, hp.x + hp.w - 14, hy + 20, 13, '#7a5200', '700', 'right');
    hy += 40;
  }
  text(ctx, `Total earned: ${v.garden.totalEarned} coins`, hp.x + 14, hp.y + hp.h - 12, 13, '#7a5200', '800');
  // tools panel
  const tp = LAYOUT.toolsPanel;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, tp.x, tp.y, tp.w, tp.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  rr(ctx, tp.x, tp.y, tp.w, tp.h, 12);
  ctx.stroke();
  text(ctx, 'TOOLS', tp.x + 14, tp.y + 22, 13, '#6b5b3e', '800');
  const canBtn = { x: tp.x + 14, y: tp.y + 32, w: 150, h: 56 };
  const canSel = v.tool === 'water';
  ctx.fillStyle = canSel ? '#dbeafe' : '#fffdf6';
  rr(ctx, canBtn.x, canBtn.y, canBtn.w, canBtn.h, 10);
  ctx.fill();
  ctx.strokeStyle = canSel ? '#3a86ff' : '#e0d3ae';
  ctx.lineWidth = canSel ? 3 : 1.5;
  rr(ctx, canBtn.x, canBtn.y, canBtn.w, canBtn.h, 10);
  ctx.stroke();
  drawCan(ctx, canBtn.x + 28, canBtn.y + 28, 0.75);
  text(ctx, 'Watering can', canBtn.x + 56, canBtn.y + 24, 13, '#2c2417', '700');
  text(ctx, 'key W', canBtn.x + 56, canBtn.y + 42, 11, '#6b5b3e', '600');
  v._canBtn = canBtn;
  const held = v.tool === 'water' ? 'watering can' : CROPS[v.tool.split(':')[1]].name;
  text(ctx, `Holding: ${held}`, tp.x + 176, tp.y + 52, 11, '#2c2417', '700');
  text(ctx, 'Click ripe crops to harvest.', tp.x + 176, tp.y + 72, 11, '#6b5b3e', '600');
  // tips panel
  const tip = LAYOUT.tipsPanel;
  ctx.fillStyle = '#eaf3ff';
  rr(ctx, tip.x, tip.y, tip.w, tip.h, 12);
  ctx.fill();
  text(ctx, 'TIP', tip.x + 14, tip.y + 22, 12, '#3a86ff', '800');
  text(ctx, v.tip, tip.x + 14, tip.y + 44, 12, '#2c3a4d', '600');
}

function drawBottomBar(ctx, v) {
  ctx.fillStyle = 'rgba(44,36,23,0.85)';
  ctx.fillRect(0, 744, 1280, 56);
  text(ctx, v.message, 24, 770, 15, '#ffe9b8', '600');
  text(ctx, '1/2/3 seeds · W can · Space end day · R restart · M mute', 1256, 770, 13, '#cbbd9a', '600', 'right');
}

function drawFloats(ctx, v) {
  for (const f of v.floats) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    text(ctx, f.text, f.x, f.y, 20, f.color, '800', 'center');
  }
  ctx.globalAlpha = 1;
}

function overlayPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(20,16,8,0.55)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 18);
  ctx.stroke();
}

function drawTitle(ctx, v) {
  overlayPanel(ctx, 290, 150, 700, 500);
  text(ctx, 'MOONFURROW', 640, 240, 54, '#2f7d4f', '800', 'center');
  text(ctx, 'ACRES', 640, 292, 54, '#e8a13c', '800', 'center');
  text(ctx, 'Plant it. Water it. Watch it grow. Sell the harvest', 640, 330, 17, '#6b5b3e', '600', 'center');
  text(ctx, 'before the year runs out.', 640, 354, 17, '#6b5b3e', '600', 'center');
  // mini garden strip
  for (let i = 0; i < 4; i++) {
    drawCrop(ctx, 430 + i * 140, 440, CROP_ORDER[i % 3], [1, 2, 3, 3][i], 1.1);
  }
  ctx.fillStyle = '#4da85c';
  rr(ctx, 490, 480, 300, 54, 12);
  ctx.fill();
  text(ctx, 'CLICK TO START', 640, 515, 22, '#fff', '800', 'center');
  text(ctx, 'Mouse: plant · water · harvest      Keys: 1/2/3 seeds · W can · Space end day', 640, 570, 14, '#6b5b3e', '600', 'center');
  text(ctx, 'Crops only grow overnight if their bed is wet. Rain waters everything free.', 640, 594, 14, '#6b5b3e', '600', 'center');
  text(ctx, 'Each season has a star crop that pays double. Winter is too cold for Goldpumpkin.', 640, 616, 14, '#6b5b3e', '600', 'center');
}

function drawDawn(ctx, v) {
  const d = v.dawn;
  const cal = v.calendar;
  overlayPanel(ctx, 390, 190, 500, 420);
  text(ctx, `Day ${cal.day} — ${cal.weatherToday().name}`, 640, 250, 30, '#23405c', '800', 'center');
  drawWeatherIcon(ctx, 640 - 130, 240, cal.weatherToday().id, 14);
  const lines = [];
  if (d.rained) lines.push(['Rain fell overnight — every bed is soaked.']);
  lines.push([`${d.grew} crop${d.grew === 1 ? '' : 's'} grew a stage.`]);
  if (d.earned > 0) lines.push([`Yesterday's harvest sold for ${d.earned} coins.`]);
  if (d.wilted > 0) lines.push([`${d.wilted} crop${d.wilted === 1 ? '' : 's'} wilted — click to clear.`]);
  if (d.pests > 0) lines.push(['Aphids moved in! Click the bug to shoo it.']);
  if (d.grew === 0 && d.wilted === 0 && d.pests === 0 && !d.rained) lines.push(['Nothing grew — dry beds grow nothing. Water them!']);
  let y = 300;
  for (const [line] of lines) {
    text(ctx, line, 640, y, 17, '#2c2417', '600', 'center');
    y += 34;
  }
  text(ctx, `Coins: ${v.garden.coins}   ·   Harvested: ${v.garden.totalHarvested}`, 640, y + 20, 16, '#7a5200', '800', 'center');
  ctx.fillStyle = '#4da85c';
  rr(ctx, 520, 520, 240, 50, 12);
  ctx.fill();
  text(ctx, 'KEEP GARDENING', 640, 552, 18, '#fff', '800', 'center');
}

function drawYearEnd(ctx, v) {
  const f = v.finalScore;
  overlayPanel(ctx, 340, 150, 600, 500);
  text(ctx, 'THE YEAR IS DONE!', 640, 220, 36, '#2f7d4f', '800', 'center');
  text(ctx, 'Four seasons of mud, rain and gold.', 640, 252, 16, '#6b5b3e', '600', 'center');
  const rows = [
    ['Coins in the pouch', `${f.coins}`],
    ['Crops harvested', `${f.harvested}  (+${f.harvestBonus})`],
    ['Seasons completed', `${f.seasons}  (+${f.seasonBonus})`],
  ];
  let y = 310;
  for (const [label, val] of rows) {
    text(ctx, label, 420, y, 18, '#2c2417', '600');
    text(ctx, val, 860, y, 18, '#7a5200', '800', 'right');
    y += 40;
  }
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(420, y - 8);
  ctx.lineTo(860, y - 8);
  ctx.stroke();
  text(ctx, 'FINAL SCORE', 420, y + 34, 20, '#2c2417', '800');
  text(ctx, `${f.total}`, 860, y + 34, 28, '#e4572e', '800', 'right');
  ctx.fillStyle = '#4da85c';
  rr(ctx, 490, 540, 300, 54, 12);
  ctx.fill();
  text(ctx, 'PRESS R TO PLAY AGAIN', 640, 575, 18, '#fff', '800', 'center');
}

export function drawGame(ctx, v) {
  // sky + grass
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.12, PALETTE.skyBottom);
  g.addColorStop(0.12, PALETTE.grass);
  g.addColorStop(1, PALETTE.grassDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 800);
  // soft clouds
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (const [cx, cy, s] of [[180, 40, 1], [980, 34, 0.8], [1180, 90, 0.6]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 22 * s, 0, Math.PI * 2);
    ctx.arc(cx + 24 * s, cy - 6 * s, 16 * s, 0, Math.PI * 2);
    ctx.arc(cx + 46 * s, cy, 18 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  drawTopBar(ctx, v);
  drawCalendar(ctx, v);
  for (let i = 0; i < COLS * ROWS; i++) drawBed(ctx, v, i);
  drawSidebar(ctx, v);
  drawBottomBar(ctx, v);
  drawFloats(ctx, v);
  // cursor tool
  if (v.screen === 'playing' && v.pointer.x > 0) {
    if (v.tool === 'water') drawCan(ctx, v.pointer.x + 14, v.pointer.y - 6, 0.85);
    else {
      const id = v.tool.split(':')[1];
      drawCrop(ctx, v.pointer.x + 10, v.pointer.y + 8, id, 1, 0.8);
    }
  }
  if (v.screen === 'title') drawTitle(ctx, v);
  if (v.screen === 'dawn') drawDawn(ctx, v);
  if (v.screen === 'yearend') drawYearEnd(ctx, v);
}

export function bedIndexAt(x, y) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const r = bedRect(col, row);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return row * COLS + col;
    }
  }
  return -1;
}
