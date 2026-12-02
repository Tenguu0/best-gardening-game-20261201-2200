// Garden simulation: beds, planting, watering, growth, pests, harvest.
// Written fresh for this entry.
import {
  CROPS, CROP_ORDER, COLS, ROWS, RAIN_SOAK, WATER_ADD, WILT_AFTER,
  START_COINS, START_SEEDS, WEATHER,
} from './config.js';
import { chance } from './random.js';

export function emptyPlot() {
  return { crop: null, moisture: 30, pest: false, matureDawns: 0, justPlanted: false };
}

export class Garden {
  constructor(rng) {
    this.rng = rng;
    this.plots = [];
    for (let i = 0; i < COLS * ROWS; i++) this.plots.push(emptyPlot());
    this.coins = START_COINS;
    this.seeds = { ...START_SEEDS };
    this.harvested = { sunpetal: 0, moonberry: 0, goldpumpkin: 0 };
    this.totalHarvested = 0;
    this.totalEarned = 0;
    this.todayEarned = 0;
    this.todayHarvested = 0;
  }

  plotAt(col, row) {
    return this.plots[row * COLS + col];
  }

  canPlant(cropId, season) {
    if (season.id === 'winter' && cropId === 'goldpumpkin') return { ok: false, why: 'Too cold for Goldpumpkin' };
    if (this.seeds[cropId] <= 0) return { ok: false, why: `No ${CROPS[cropId].name} seeds — buy more` };
    return { ok: true };
  }

  plant(plot, cropId, season) {
    if (plot.crop) return { ok: false, why: 'Bed already planted' };
    const check = this.canPlant(cropId, season);
    if (!check.ok) return check;
    this.seeds[cropId] -= 1;
    plot.crop = { type: cropId, growth: 0, wilted: false };
    plot.matureDawns = 0;
    plot.pest = false;
    plot.justPlanted = true;
    return { ok: true };
  }

  buySeed(cropId) {
    const def = CROPS[cropId];
    if (this.coins < def.seed) return { ok: false, why: 'Not enough coins' };
    this.coins -= def.seed;
    this.seeds[cropId] += 1;
    return { ok: true };
  }

  water(plot) {
    if (!plot.crop) return { ok: false, why: 'Nothing planted here' };
    if (plot.crop.wilted) return { ok: false, why: 'Wilted — clear it first' };
    plot.moisture = Math.min(100, plot.moisture + WATER_ADD);
    return { ok: true };
  }

  harvest(plot, season) {
    if (!plot.crop) return { ok: false, why: 'Nothing to harvest' };
    if (plot.crop.wilted) {
      plot.crop = null;
      plot.pest = false;
      plot.matureDawns = 0;
      return { ok: true, cleared: true };
    }
    const def = CROPS[plot.crop.type];
    if (plot.crop.growth < def.grow) return { ok: false, why: `${def.name} is not ripe yet` };
    const star = season.star === plot.crop.type;
    const value = def.sell * (star ? 2 : 1);
    this.coins += value;
    this.totalEarned += value;
    this.todayEarned += value;
    this.harvested[plot.crop.type] += 1;
    this.totalHarvested += 1;
    this.todayHarvested += 1;
    plot.crop = null;
    plot.pest = false;
    plot.matureDawns = 0;
    return { ok: true, value, star, crop: def.name };
  }

  shoo(plot) {
    if (!plot.pest) return false;
    plot.pest = false;
    return true;
  }

  isMature(plot) {
    if (!plot.crop || plot.crop.wilted) return false;
    return plot.crop.growth >= CROPS[plot.crop.type].grow;
  }

  // One dawn: weather + season drive moisture, growth, wilting and pests.
  // Returns a short summary the day-end overlay shows.
  dawn(season, weather) {
    const events = { grew: 0, wilted: 0, pests: 0, rained: weather.id === 'rain' };
    const decay = season.id === 'winter' ? Math.floor(WEATHER[weather.id].decay / 2) : WEATHER[weather.id].decay;
    for (const plot of this.plots) {
      if (weather.id === 'rain') plot.moisture = Math.min(100, plot.moisture + RAIN_SOAK);
      else plot.moisture = Math.max(0, plot.moisture - decay);
      const c = plot.crop;
      if (!c) continue;
      if (c.wilted) continue;
      const def = CROPS[c.type];
      if (this.isMature(plot)) {
        plot.matureDawns += 1;
        if (plot.matureDawns >= WILT_AFTER) {
          c.wilted = true;
          events.wilted += 1;
        }
        continue;
      }
      if (plot.pest) continue; // aphids eat the day's growth
      if (season.id === 'winter' && c.type === 'goldpumpkin') continue; // too cold to grow
      if (plot.moisture > 0) {
        c.growth += 1;
        events.grew += 1;
      }
    }
    // Aphids: one may move in on a random growing bed.
    if (chance(this.rng, 0.28)) {
      const candidates = this.plots.filter((p) => p.crop && !p.crop.wilted && !this.isMature(p) && !p.pest);
      if (candidates.length > 0) {
        candidates[Math.floor(this.rng() * candidates.length)].pest = true;
        events.pests += 1;
      }
    }
    this.todayEarned = 0;
    this.todayHarvested = 0;
    return events;
  }

  seedCount() {
    return CROP_ORDER.reduce((n, id) => n + this.seeds[id], 0);
  }
}
