export const BOARD_SIZE = 15;
export const TOKEN_COUNT = 4;
export const PLAYER_COUNT_OPTIONS = [2, 3, 4];
export const WIN_DICE = 6;

export type CellType = 'normal' | 'safe' | 'home_path' | 'home_base' | 'start' | 'center';

// Safe positions (absolute 0-51)
export const SAFE_POSITIONS = [0, 8, 13, 21, 26, 34, 39, 47];

// Player start positions (absolute index on main path)
export const PLAYER_START_POSITIONS = [0, 13, 26, 39];

// Home entry: after 51 player-relative steps, enter home path
export const HOME_ENTRY_POSITIONS = [50, 11, 24, 37];

export const MAIN_PATH_LENGTH = 52;
export const HOME_PATH_LENGTH = 6;
export const TOTAL_STEPS_TO_WIN = 57;
export const INITIAL_POSITION = -1;
export const WIN_POSITION = 57;

export const RULES = {
  DICE_TO_START: 6,
  EXTRA_TURN_ON_SIX: true,
  EXTRA_TURN_ON_CAPTURE: true,
  TRIPLE_SIX_SKIP: true,
  SAFE_SQUARES_IMMUNE: true,
  BLOCKADE_RULE: false,
};
