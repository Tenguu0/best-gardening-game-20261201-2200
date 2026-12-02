// Deterministic staged states for screenshots (?shot=start|play|harvest|end).
// Real renders of the game's own code — the garden is built through the same
// plant/growth fields the live game uses. Written fresh for this entry.
import { CROPS } from './config.js';

function setPlot(garden, idx, cropId, growth, moisture, pest = false) {
  const plot = garden.plots[idx];
  plot.crop = { type: cropId, growth, wilted: false };
  plot.moisture = moisture;
  plot.pest = pest;
  plot.matureDawns = 0;
}

export function stageShot(game, name) {
  const { garden, calendar } = game;
  garden.plots.forEach((p) => {
    p.crop = null;
    p.moisture = 30;
    p.pest = false;
    p.matureDawns = 0;
  });
  garden.floats = [];
  if (name === 'start') {
    game.screen = 'title';
    garden.coins = 40;
    setPlot(garden, 0, 'sunpetal', 2, 70);
    setPlot(garden, 1, 'sunpetal', 1, 45);
    setPlot(garden, 2, 'moonberry', 3, 80);
    setPlot(garden, 3, 'goldpumpkin', 2, 55);
    setPlot(garden, 4, 'moonberry', 1, 30);
    setPlot(garden, 5, 'sunpetal', 2, 90);
    setPlot(garden, 8, 'goldpumpkin', 5, 60);
    setPlot(garden, 9, 'moonberry', 2, 40);
    calendar.day = 1;
    game.message = 'Welcome to Moonfurrow Acres — pick a seed and plant it!';
    return;
  }
  if (name === 'play') {
    game.screen = 'playing';
    calendar.day = 4; // Spring, day 4
    garden.coins = 86;
    garden.seeds = { sunpetal: 4, moonberry: 2, goldpumpkin: 1 };
    garden.harvested = { sunpetal: 3, moonberry: 1, goldpumpkin: 0 };
    garden.totalHarvested = 4;
    garden.totalEarned = 48;
    setPlot(garden, 0, 'sunpetal', 2, 75);
    setPlot(garden, 1, 'sunpetal', 1, 40);
    setPlot(garden, 2, 'moonberry', 2, 85);
    setPlot(garden, 3, 'goldpumpkin', 1, 55);
    setPlot(garden, 4, 'moonberry', 3, 65);
    setPlot(garden, 5, 'sunpetal', 0, 90);
    setPlot(garden, 6, 'goldpumpkin', 3, 35, true); // aphid on it
    setPlot(garden, 8, 'sunpetal', 2, 70);
    setPlot(garden, 9, 'moonberry', 1, 45);
    setPlot(garden, 10, 'goldpumpkin', 4, 60);
    game.tool = 'water';
    game.message = 'Watered the Moonberry bed. Beds only grow overnight when wet.';
    return;
  }
  if (name === 'harvest') {
    game.screen = 'playing';
    calendar.day = 9; // Summer, day 2 — Moonberry is the star crop
    garden.coins = 214;
    garden.seeds = { sunpetal: 2, moonberry: 4, goldpumpkin: 0 };
    garden.harvested = { sunpetal: 7, moonberry: 5, goldpumpkin: 1 };
    garden.totalHarvested = 13;
    garden.totalEarned = 176;
    setPlot(garden, 0, 'moonberry', 3, 60);
    setPlot(garden, 1, 'sunpetal', 2, 70);
    setPlot(garden, 2, 'moonberry', 3, 55);
    setPlot(garden, 3, 'goldpumpkin', 5, 40);
    setPlot(garden, 4, 'sunpetal', 2, 80);
    setPlot(garden, 5, 'moonberry', 2, 65);
    setPlot(garden, 6, 'moonberry', 3, 50);
    setPlot(garden, 8, 'goldpumpkin', 4, 75);
    setPlot(garden, 9, 'sunpetal', 1, 45);
    setPlot(garden, 10, 'moonberry', 1, 90);
    game.tool = 'seed:moonberry';
    game.message = 'Moonberry is the Summer star crop — it pays double!';
    game.floats = [{ x: 640, y: 300, text: '+60', life: 1, color: '#ffb703' }];
    return;
  }
  if (name === 'end') {
    game.screen = 'yearend';
    calendar.day = 28;
    garden.coins = 342;
    garden.totalHarvested = 31;
    garden.totalEarned = 318;
    garden.harvested = { sunpetal: 14, moonberry: 11, goldpumpkin: 6 };
    setPlot(garden, 0, 'sunpetal', 2, 50);
    setPlot(garden, 4, 'moonberry', 3, 60);
    setPlot(garden, 8, 'goldpumpkin', 5, 40);
    game.finalScore = { coins: 342, harvested: 31, harvestBonus: 310, seasons: 4, seasonBonus: 100, total: 752 };
    game.message = 'The year is done — what a harvest!';
  }
}
