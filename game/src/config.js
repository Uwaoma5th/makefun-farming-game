// Bramblewick Farm — tuning and content tables.
// One place for every number the world and the renderer share: the field
// layout, the four crops, the day length, the seasons and the goal.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;

export const STEP = 1 / 60;
export const DAY_SECONDS = 75;
export const DAYS_PER_SEASON = 10;
export const GOAL_COINS = 500;

export const COLS = 8;
export const ROWS = 5;
export const PLOT = 100;
export const GAP = 8;
export const FIELD_X = 300;
export const FIELD_Y = 150;

export const PLAYER_SPEED = 270;
export const PLAYER_RADIUS = 20;

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_DAYS = DAYS_PER_SEASON;

// season index -> sky, hills, soil and grass colours used by the renderer.
export const SEASON_STYLE = [
  { skyTop: '#7ec8f2', skyBottom: '#dff3e2', hill: '#7fae62', grass: '#79b264', soil: '#6b4a2f', soilWet: '#4e3520' },
  { skyTop: '#5fb2ef', skyBottom: '#fdf3c4', hill: '#5f9e4e', grass: '#5da24f', soil: '#7a5233', soilWet: '#59391f' },
  { skyTop: '#e8a35c', skyBottom: '#f7e3b0', hill: '#a9803e', grass: '#b08a3e', soil: '#6e4c2c', soilWet: '#503521' },
  { skyTop: '#9db8d6', skyBottom: '#e8eef4', hill: '#8a9aa8', grass: '#a9b6a4', soil: '#5d4630', soilWet: '#453322' },
];

export const CROPS = [
  {
    id: 'wheat',
    name: 'Wheat',
    seedPrice: 2,
    sellPrice: 6,
    days: 2,
    leaf: '#5da24f',
    fruit: '#e8c33c',
    blurb: 'Fast and forgiving.',
  },
  {
    id: 'carrot',
    name: 'Carrot',
    seedPrice: 4,
    sellPrice: 10,
    days: 3,
    leaf: '#3f8f3a',
    fruit: '#e87830',
    blurb: 'Orange gold underground.',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    seedPrice: 5,
    sellPrice: 12,
    days: 3,
    leaf: '#2f7d33',
    fruit: '#d83a2e',
    blurb: 'Juicy, needs water.',
  },
  {
    id: 'pumpkin',
    name: 'Pumpkin',
    seedPrice: 8,
    sellPrice: 18,
    days: 4,
    leaf: '#2e6e2e',
    fruit: '#e8862a',
    blurb: 'Slow, heavy, worth it.',
  },
];

export const TOOL_HOE = 'hoe';
export const TOOL_SEED = 'seed';
export const TOOL_WATER = 'water';
export const TOOL_HAND = 'hand';
export const TOOLS = [TOOL_HOE, TOOL_SEED, TOOL_WATER, TOOL_HAND];
export const TOOL_LABELS = {
  [TOOL_HOE]: 'Hoe',
  [TOOL_SEED]: 'Seeds',
  [TOOL_WATER]: 'Water',
  [TOOL_HAND]: 'Harvest',
};

export const BEST_KEY = 'bramblewick-best-coins';
