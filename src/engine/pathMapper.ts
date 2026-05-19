import { PlayerIndex } from '../constants/types';

// Player start offsets on the 52-cell main ring
export const PLAYER_PATH_OFFSETS: Record<number, number> = {
  0: 0,   // Red   – starts at absolute index 0
  1: 13,  // Blue  – starts at absolute index 13
  2: 26,  // Green – starts at absolute index 26 (wait: path index 27 is green start in board)
  3: 39,  // Yellow
};

export const HOME_ENTRY_STEP = 51;

export function stepToAbsolutePosition(playerIndex: PlayerIndex, step: number): number {
  if (step < 0) return -1;
  if (step > HOME_ENTRY_STEP) return 52 + (step - HOME_ENTRY_STEP - 1);
  const offset = PLAYER_PATH_OFFSETS[playerIndex];
  return (offset + step) % 52;
}

export function getAbsolutePosition(playerIndex: PlayerIndex, step: number): number {
  return stepToAbsolutePosition(playerIndex, step);
}

export function sameCell(
  player1: PlayerIndex, step1: number,
  player2: PlayerIndex, step2: number
): boolean {
  if (step1 < 0 || step2 < 0) return false;
  if (step1 > HOME_ENTRY_STEP || step2 > HOME_ENTRY_STEP) return false;
  return stepToAbsolutePosition(player1, step1) === stepToAbsolutePosition(player2, step2);
}

// Safe absolute positions – player starts + 4 star squares
// Red=0, star=7, Blue=13, star=19, Green=27, star=32, Yellow=39, star=44
export const SAFE_ABSOLUTE_POSITIONS = new Set([0, 7, 13, 19, 27, 32, 39, 44]);

export function isSafePosition(absolutePos: number): boolean {
  return SAFE_ABSOLUTE_POSITIONS.has(absolutePos);
}

// 52 main-path grid cells [row, col] – must EXACTLY match LudoBoard.tsx PATH array
export const PATH_GRID: [number, number][] = [
  [13, 1], // 0  Red start
  [12, 1], // 1
  [11, 1], // 2
  [10, 1], // 3
  [9,  1], // 4
  [8,  1], // 5
  [7,  1], // 6
  [6,  1], // 7  safe ★
  [6,  2], // 8
  [6,  3], // 9
  [6,  4], // 10
  [6,  5], // 11
  [6,  6], // 12
  [5,  6], // 13  Blue start
  [4,  6], // 14
  [3,  6], // 15
  [2,  6], // 16
  [1,  6], // 17
  [0,  6], // 18
  [0,  7], // 19  safe ★
  [0,  8], // 20
  [1,  8], // 21
  [2,  8], // 22
  [3,  8], // 23
  [4,  8], // 24
  [5,  8], // 25
  [6,  8], // 26
  [6,  9], // 27  Green start
  [6, 10], // 28
  [6, 11], // 29
  [6, 12], // 30
  [6, 13], // 31
  [7, 13], // 32  safe ★
  [8, 13], // 33
  [8, 12], // 34
  [8, 11], // 35
  [8, 10], // 36
  [8,  9], // 37
  [8,  8], // 38
  [9,  8], // 39  Yellow start
  [10, 8], // 40
  [11, 8], // 41
  [12, 8], // 42
  [13, 8], // 43
  [14, 8], // 44  safe ★
  [14, 7], // 45
  [14, 6], // 46
  [13, 6], // 47
  [12, 6], // 48
  [11, 6], // 49
  [10, 6], // 50
  [9,  6], // 51  → Red home entry
];

// Home paths (6 cells from home-entry direction to center [7,7])
export const HOME_PATH_GRID: Record<number, [number, number][]> = {
  0: [[8,2],[8,3],[8,4],[8,5],[8,6],[7,7]],   // Red → right along row 8
  1: [[12,7],[11,7],[10,7],[9,7],[8,7],[7,7]], // Blue → up along col 7
  2: [[7,12],[7,11],[7,10],[7,9],[7,8],[7,7]], // Green → left along row 7
  3: [[2,7],[3,7],[4,7],[5,7],[6,7],[7,7]],   // Yellow → down along col 7
};

// Yard positions for each player's 4 tokens
export const HOME_BASE_GRID: Record<number, [number, number][]> = {
  0: [[10,2],[10,4],[12,2],[12,4]], // Red   bottom-left
  1: [[10,10],[10,12],[12,10],[12,12]], // Blue  bottom-right
  2: [[2,2],[2,4],[4,2],[4,4]],    // Green top-left
  3: [[2,10],[2,12],[4,10],[4,12]],// Yellow top-right
};

export function getTokenGridPos(playerIndex: PlayerIndex, step: number): [number, number] | null {
  if (step === -1) return null;
  if (step <= HOME_ENTRY_STEP) {
    const absPos = stepToAbsolutePosition(playerIndex, step);
    if (absPos >= 0 && absPos < PATH_GRID.length) return PATH_GRID[absPos];
    return null;
  }
  const homeStep = step - HOME_ENTRY_STEP - 1;
  const homePath = HOME_PATH_GRID[playerIndex];
  if (homeStep >= 0 && homeStep < homePath.length) return homePath[homeStep];
  return [7, 7];
}

export function gridToPixel(row: number, col: number, cellSize: number, boardOffset = 0) {
  return {
    x: boardOffset + col * cellSize + cellSize / 2,
    y: boardOffset + row * cellSize + cellSize / 2,
  };
}
