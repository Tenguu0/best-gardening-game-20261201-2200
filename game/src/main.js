// Moonfurrow Acres — state machine, game loop, input routing, scoring.
// Written fresh for this entry.
import { VIEW_W, VIEW_H, CROPS, CROP_ORDER, LAYOUT, seasonOf } from './config.js';
import { mulberry32, hashSeed } from './random.js';
import { Sfx } from './audio.js';
import { Pointer, Keys, inside } from './input.js';
import { Garden } from './garden.js';
import { Calendar } from './seasons.js';
import { drawGame, bedIndexAt } from './render.js';
import { stageShot } from './shots.js';

const TIPS = [
  'Crops only grow overnight if their bed is wet.',
  'Rain waters every bed for free — plant before a rainy day.',
  'Each season has a star crop that pays double.',
  'A ripe crop left 2 dawns wilts. Harvest on time!',
  'Aphids eat a whole day of growth — click the bug to shoo it.',
  'Winter is too cold for Goldpumpkin. Plant it in Autumn.',
  'Slow crops pay more. Balance quick coins against big paydays.',
];

export function createGame(seedText = 'moonfurrow') {
  const rng = mulberry32(hashSeed(seedText));
  const garden = new Garden(rng);
  const calendar = new Calendar(rng);
  return {
    rng,
    garden,
    calendar,
    screen: 'title', // title | playing | dawn | yearend
    tool: 'water',
    message: 'Welcome to Moonfurrow Acres — pick a seed and plant it!',
    floats: [],
    dawn: null,
    finalScore: null,
    tip: TIPS[0],
    hover: -1,
    pointer: { x: -100, y: -100 },
    sfx: new Sfx(),
  };
}

function finalScoreOf(game) {
  const harvestBonus = game.garden.totalHarvested * 10;
  const seasonBonus = 4 * 25;
  return {
    coins: game.garden.coins,
    harvested: game.garden.totalHarvested,
    harvestBonus,
    seasons: 4,
    seasonBonus,
    total: game.garden.coins + harvestBonus + seasonBonus,
  };
}

function endDay(game) {
  const { garden, calendar } = game;
  const earned = garden.todayEarned;
  const harvested = garden.todayHarvested;
  const events = garden.dawn(calendar.season(), calendar.weatherToday());
  if (calendar.isLastDay()) {
    game.finalScore = finalScoreOf(game);
    game.screen = 'yearend';
    game.sfx.day();
    return;
  }
  calendar.advance();
  game.dawn = { ...events, earned, harvested };
  game.screen = 'dawn';
  game.tip = TIPS[(calendar.day - 1) % TIPS.length];
  game.sfx.day();
  if (events.wilted > 0) game.sfx.wilt();
}

function resetGame(game, seedText) {
  const fresh = createGame(seedText || `moonfurrow-${Date.now()}`);
  Object.assign(game, fresh);
  game.screen = 'playing';
}

function addFloat(game, x, y, text, color = '#ffb703') {
  game.floats.push({ x, y, text, life: 1, color });
}

function handleBedClick(game, idx) {
  const { garden, calendar } = game;
  const plot = garden.plots[idx];
  const bedCenter = { x: 24 + (idx % 4) * 228 + 106, y: 122 + Math.floor(idx / 4) * 204 + 90 };
  if (plot.pest) {
    garden.shoo(plot);
    game.message = 'Shooed the aphid away. The bed can grow again.';
    game.sfx.shoo();
    return;
  }
  if (plot.crop && plot.crop.wilted) {
    garden.harvest(plot, calendar.season());
    game.message = 'Cleared a wilted crop. The bed is empty again.';
    return;
  }
  if (plot.crop && garden.isMature(plot)) {
    const res = garden.harvest(plot, calendar.season());
    if (res.ok) {
      addFloat(game, bedCenter.x, bedCenter.y - 40, `+${res.value}`);
      game.message = res.star
        ? `Harvested ${res.crop} — star crop! +${res.value} coins.`
        : `Harvested ${res.crop} for +${res.value} coins.`;
      game.sfx.harvest();
      game.sfx.coin();
    }
    return;
  }
  if (!plot.crop) {
    if (!game.tool.startsWith('seed:')) {
      game.message = 'Pick a seed first — press 1, 2 or 3, or click a seed card.';
      game.sfx.error();
      return;
    }
    const cropId = game.tool.split(':')[1];
    const res = garden.plant(plot, cropId, calendar.season());
    if (res.ok) {
      game.message = `Planted ${CROPS[cropId].name}. Water it so it grows tonight.`;
      game.sfx.plant();
    } else {
      game.message = res.why;
      game.sfx.error();
    }
    return;
  }
  // growing crop
  if (game.tool === 'water') {
    const res = garden.water(plot);
    if (res.ok) {
      game.message = 'Watered. Moisture carries into tonight.';
      game.sfx.water();
    } else {
      game.message = res.why;
      game.sfx.error();
    }
  } else {
    game.message = 'That crop is still growing — water it (W) or wait for dawn.';
  }
}

function handleClick(game, click) {
  const { x, y } = click;
  game.sfx.ensure();
  if (game.screen === 'title') {
    game.screen = 'playing';
    game.message = 'Pick a seed (1/2/3) and click an empty bed to plant.';
    return;
  }
  if (game.screen === 'dawn') {
    game.screen = 'playing';
    return;
  }
  if (game.screen === 'yearend') {
    resetGame(game);
    return;
  }
  // playing
  if (inside(x, y, LAYOUT.endDayBtn)) {
    endDay(game);
    return;
  }
  // seed cards + buy buttons
  if (game._seedHits) {
    for (const id of CROP_ORDER) {
      const hit = game._seedHits[id];
      if (!hit) continue;
      if (inside(x, y, hit.buy)) {
        const res = game.garden.buySeed(id);
        game.message = res.ok ? `Bought a ${CROPS[id].name} seed for ${CROPS[id].seed} coins.` : res.why;
        if (res.ok) game.sfx.coin();
        else game.sfx.error();
        return;
      }
      if (inside(x, y, hit.card)) {
        game.tool = `seed:${id}`;
        game.message = `Holding ${CROPS[id].name} seeds — click an empty bed to plant.`;
        return;
      }
    }
  }
  if (game._canBtn && inside(x, y, game._canBtn)) {
    game.tool = 'water';
    game.message = 'Holding the watering can — click a bed to water it.';
    return;
  }
  const idx = bedIndexAt(x, y);
  if (idx >= 0) handleBedClick(game, idx);
}

function handleKeys(game, keys) {
  if (keys.take('m')) {
    const muted = game.sfx.toggleMute();
    game.message = muted ? 'Sound off.' : 'Sound on.';
  }
  if (game.screen === 'yearend' && keys.take('r')) {
    resetGame(game);
    return;
  }
  if (game.screen === 'playing') {
    if (keys.take('1')) game.tool = 'seed:sunpetal';
    if (keys.take('2')) game.tool = 'seed:moonberry';
    if (keys.take('3')) game.tool = 'seed:goldpumpkin';
    if (keys.take('w')) game.tool = 'water';
    if (keys.take(' ') || keys.take('enter')) endDay(game);
  } else if (game.screen === 'dawn' && (keys.take(' ') || keys.take('enter'))) {
    game.screen = 'playing';
  } else if (game.screen === 'title' && (keys.take(' ') || keys.take('enter'))) {
    game.screen = 'playing';
  }
}

export function start() {
  const canvas = document.getElementById('game');
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const seedText = params.get('seed') || 'moonfurrow';
  const game = createGame(seedText);
  const pointer = new Pointer(canvas);
  const keys = new Keys();
  const shot = params.get('shot');
  if (shot) stageShot(game, shot);
  window.__game = game; // exposed for play-testing

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.pointer.x = pointer.x;
    game.pointer.y = pointer.y;
    if (game.screen === 'playing') {
      game.hover = bedIndexAt(pointer.x, pointer.y);
    } else {
      game.hover = -1;
    }
    const click = pointer.takeClick();
    if (click) handleClick(game, click);
    handleKeys(game, keys);
    for (const f of game.floats) {
      f.life -= dt * 0.7;
      f.y -= 26 * dt;
    }
    game.floats = game.floats.filter((f) => f.life > 0);
    drawGame(ctx, game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

start();
