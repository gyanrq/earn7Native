// Board is a 15x15 grid
// Each cell is described by [row, col]

// The outer path (52 squares) mapped to grid coordinates
// Starting from red player's start (bottom-left area), going clockwise

export const MAIN_PATH_COORDS: [number, number][] = [
  // Red start area → going up left column
  [6, 1],   // 0 - Red start (safe)
  [5, 1],   // 1
  [4, 1],   // 2
  [3, 1],   // 3
  [2, 1],   // 4
  [1, 1],   // 5
  // Top-left corner going right
  [0, 1],   // 6
  [0, 2],   // 7
  [0, 3],   // 8 - safe (star)
  [0, 4],   // 9
  [0, 5],   // 10
  // Blue start area → going down right
  [1, 6],   // 11
  [2, 6],   // 12
  [3, 6],   // 13 - Blue start (safe)
  [4, 6],   // 14
  [5, 6],   // 15
  // Top center going right
  [6, 6],   // 16
  [6, 7],   // 17
  [6, 8],   // 18
  // Top-right corner going right
  [5, 8],   // 19
  [4, 8],   // 20
  [3, 8],   // 21 - safe (star)
  [2, 8],   // 22
  [1, 8],   // 23
  [0, 8],   // 24
  [0, 9],   // 25
  [0, 10],  // 26 - Green start (safe)
  [0, 11],  // 27
  [0, 12],  // 28
  [0, 13],  // 29
  // Right column going down
  [1, 13],  // 30
  [2, 13],  // 31
  [3, 13],  // 32
  [4, 13],  // 33
  [5, 13],  // 34 - safe (star)
  [6, 13],  // 35
  // Right center going down
  [6, 8],   // 36 -- NOTE: reused; handle specially
  [7, 8],   // 37 - Yellow start entry
  [8, 8],   // 38
  // Bottom-right corner going down-left
  [8, 13],  // 39 - Yellow start (safe)
  [9, 13],  // 40
  [10, 13], // 41
  [11, 13], // 42
  [12, 13], // 43
  [13, 13], // 44
  [14, 13], // 45
  // Bottom going left
  [14, 12], // 46
  [14, 11], // 47 - safe (star)
  [14, 10], // 48
  [14, 9],  // 49
  [14, 8],  // 50
  // Yellow home column going up
  [13, 8],  // 51 - Yellow home path start
];

// Home path coordinates for each player (6 cells leading to center)
export const HOME_PATH_COORDS: { [player: number]: [number, number][] } = {
  0: [ // Red home path (going right from col 1)
    [7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6],
  ],
  1: [ // Blue home path (going down from row 1)
    [1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7],
  ],
  2: [ // Green home path (going left from col 13)
    [7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8],
  ],
  3: [ // Yellow home path (going up from row 13)
    [13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7],
  ],
};

// Home base positions for each player (4 tokens each)
export const HOME_BASE_COORDS: { [player: number]: [number, number][] } = {
  0: [[9, 2], [10, 2], [9, 4], [10, 4]],   // Red - bottom left
  1: [[2, 2], [3, 2], [2, 4], [3, 4]],     // Blue - top left  
  2: [[2, 10], [3, 10], [2, 12], [3, 12]], // Green - top right
  3: [[9, 10], [10, 10], [9, 12], [10, 12]], // Yellow - bottom right
};

// Start cells for each player (where they enter the main path)
export const PLAYER_START_CELLS: { [player: number]: [number, number] } = {
  0: [6, 1],   // Red
  1: [1, 6],   // Blue  -- CHANGED: was [3,6], now [1,6] to match path index 11 area
  2: [8, 13],  // Green -- Actually position 39 area; redefine below
  3: [13, 8],  // Yellow
};

// ---- Simplified coordinate system ----
// We use a flat 15x15 grid. Let's use precise positions.

// Cell size in pixels (calculated at runtime based on screen width)
export const CELL_SIZE_BASE = 24;

// Board dimensions: 15 cells × cell_size
export const BOARD_COLS = 15;
export const BOARD_ROWS = 15;

// Which cells are "safe" (star) on the outer path
export const SAFE_OUTER_CELLS: [number, number][] = [
  [6, 1], [0, 8], [1, 6], [6, 13], [8, 6], [13, 8], [8, 1], [14, 6],
];

// Player quadrant colors for home base areas
export const QUADRANT_BOUNDS: { [player: number]: { rows: [number, number]; cols: [number, number] } } = {
  0: { rows: [9, 14], cols: [0, 5] },   // Red: bottom-left
  1: { rows: [0, 5],  cols: [0, 5] },   // Blue: top-left
  2: { rows: [0, 5],  cols: [9, 14] },  // Green: top-right
  3: { rows: [9, 14], cols: [9, 14] },  // Yellow: bottom-right
};

export type Position = {
  row: number;
  col: number;
};

export function coordToKey(row: number, col: number): string {
  return `${row},${col}`;
}

export function keyToCoord(key: string): Position {
  const [row, col] = key.split(',').map(Number);
  return { row, col };
}
