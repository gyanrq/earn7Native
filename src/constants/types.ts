export type PlayerIndex = 0 | 1 | 2 | 3;
export type TokenIndex = 0 | 1 | 2 | 3;
export type Difficulty = 'easy' | 'medium' | 'hard';
export type GamePhase = 'setup' | 'playing' | 'finished';
export type TurnPhase = 'roll' | 'move' | 'ai_thinking';

export interface TokenState {
  playerId: PlayerIndex;
  tokenId: TokenIndex;
  // -1  = in home base (not yet started)
  // 0-51 = steps taken from own start (player-relative)
  // 52-57 = on home path (52=first home cell … 57=won)
  position: number;
  isHome: boolean; // true = reached center (won)
}

export interface PlayerState {
  id: PlayerIndex;
  name: string;
  isAI: boolean;
  difficulty?: Difficulty;
  tokens: TokenState[];
  tokensHome: number;
  isEliminated: boolean;
  rank?: number;
  consecutiveSixes: number;
  stats: {
    captures: number;
    totalMoves: number;
    diceSixes: number;
  };
}

export interface GameState {
  phase: GamePhase;
  turnPhase: TurnPhase;
  currentPlayer: PlayerIndex;
  players: PlayerState[];
  diceValue: number | null;
  diceRolling: boolean;
  movableTokens: TokenIndex[];
  lastRolledSix: boolean;
  consecutiveSixes: number;
  winner: PlayerIndex | null;
  rankings: PlayerIndex[];
  moveHistory: MoveRecord[];
  turnCount: number;
  gameStartTime: number;
}

export interface MoveRecord {
  player: PlayerIndex;
  token: TokenIndex;
  from: number;
  to: number;
  dice: number;
  captured?: { player: PlayerIndex; token: TokenIndex };
  timestamp: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  animationSpeed: 'slow' | 'normal' | 'fast';
  showHints: boolean;
  theme: 'dark' | 'neon';
}

export interface GameStats {
  gamesPlayed: number;
  gamesWon: number;
  gamesLost: number;
  totalCaptures: number;
  totalMoves: number;
  longestGame: number;
  fastestWin: number;
  winsByPlayer: { [key: string]: number };
}
