// Moonfurrow Acres — tuning, crops, seasons, palette, layout.
// Written fresh for this entry (best-gardening-game-20261201-2200).

export const VIEW_W = 1280;
export const VIEW_H = 800;

export const CROPS = {
  sunpetal: {
    id: 'sunpetal', name: 'Sunpetal', seed: 5, grow: 2, sell: 12,
    color: '#ffd94a', petal: '#ff9ecf', leaf: '#4da85c',
    blurb: '2 days · cheap',
  },
  moonberry: {
    id: 'moonberry', name: 'Moonberry', seed: 12, grow: 3, sell: 30,
    color: '#b78cff', petal: '#7dd8ff', leaf: '#3f8f5f',
    blurb: '3 days · steady',
  },
  goldpumpkin: {
    id: 'goldpumpkin', name: 'Goldpumpkin', seed: 25, grow: 5, sell: 70,
    color: '#ff9a3c', petal: '#ffb347', leaf: '#2f7d4f',
    blurb: '5 days · big payoff',
  },
};
export const CROP_ORDER = ['sunpetal', 'moonberry', 'goldpumpkin'];

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ddb8a', star: 'sunpetal' },
  { id: 'summer', name: 'Summer', color: '#ffcf5c', star: 'moonberry' },
  { id: 'autumn', name: 'Autumn', color: '#ff9a5c', star: 'goldpumpkin' },
  { id: 'winter', name: 'Winter', color: '#9fd8ff', star: null },
];
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const COLS = 4;
export const ROWS = 3;

export const WEATHER = {
  sunny: { id: 'sunny', name: 'Sunny', decay: 40, label: 'Sun' },
  cloudy: { id: 'cloudy', name: 'Cloudy', decay: 25, label: 'Cloud' },
  rain: { id: 'rain', name: 'Rain', decay: 0, label: 'Rain' },
};
export const RAIN_SOAK = 60; // moisture rain adds to every bed
export const WATER_ADD = 55; // moisture one watering adds
export const WILT_AFTER = 2; // dawns past mature before a crop wilts
export const START_COINS = 40;
export const START_SEEDS = { sunpetal: 6, moonberry: 3, goldpumpkin: 1 };

export const PALETTE = {
  skyTop: '#bfe8ff', skyBottom: '#eaf7e4',
  grass: '#8fce6e', grassDark: '#79bd5c',
  soil: '#7a5230', soilDark: '#5f3d22', soilLight: '#96683d',
  panel: '#fff8e7', panelEdge: '#d9c49a',
  ink: '#2c2417', inkSoft: '#6b5b3e',
  gold: '#ffb703', red: '#e4572e', blue: '#3a86ff',
};

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 58 },
  endDayBtn: { x: 1072, y: 10, w: 184, h: 38 },
  calendar: { x: 24, y: 66, w: 1232, h: 42 },
  garden: { x: 24, y: 122, w: 896, h: 598 },
  bed: { w: 212, h: 190, gapX: 16, gapY: 14 },
  sidebar: { x: 952, y: 122, w: 304, h: 598 },
  seedsPanel: { x: 952, y: 122, w: 304, h: 208 },
  harvestPanel: { x: 952, y: 342, w: 304, h: 178 },
  toolsPanel: { x: 952, y: 532, w: 304, h: 108 },
  tipsPanel: { x: 952, y: 652, w: 304, h: 68 },
  bottomBar: { x: 0, y: 744, w: 1280, h: 56 },
};

export function bedRect(col, row) {
  return {
    x: LAYOUT.garden.x + col * (LAYOUT.bed.w + LAYOUT.bed.gapX),
    y: LAYOUT.garden.y + row * (LAYOUT.bed.h + LAYOUT.bed.gapY),
    w: LAYOUT.bed.w,
    h: LAYOUT.bed.h,
  };
}

export function seasonOf(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
