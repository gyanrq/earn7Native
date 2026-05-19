import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameState, PlayerIndex, TokenIndex, Difficulty, GameSettings, GameStats } from '../constants/types';
import {
  createInitialGameState, createPlayer, rollDice,
  applyDiceRoll, applyMove, deepClone
} from '../engine/gameEngine';
import { getAIMove } from '../engine/aiPlayer';

const SAVE_KEY = '@ludo_game_state';
const SETTINGS_KEY = '@ludo_settings';
const STATS_KEY = '@ludo_stats';

const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  hapticsEnabled: true,
  animationSpeed: 'normal',
  showHints: true,
  theme: 'dark',
};

const DEFAULT_STATS: GameStats = {
  gamesPlayed: 0,
  gamesWon: 0,
  gamesLost: 0,
  totalCaptures: 0,
  totalMoves: 0,
  longestGame: 0,
  fastestWin: Infinity,
  winsByPlayer: {},
};

interface GameStore {
  gameState: GameState | null;
  settings: GameSettings;
  stats: GameStats;
  isLoading: boolean;

  // Game actions
  startNewGame: (playerCount: number, aiPlayers: number[], difficulty: Difficulty) => void;
  rollDiceAction: () => void;
  moveTokenAction: (tokenId: TokenIndex) => void;
  triggerAITurn: () => void;
  resetGame: () => void;
  saveGame: () => Promise<void>;
  loadSavedGame: () => Promise<boolean>;

  // Settings
  updateSettings: (settings: Partial<GameSettings>) => void;
  loadSettings: () => Promise<void>;

  // Stats
  loadStats: () => Promise<void>;
  updateStats: (won: boolean, gameState: GameState) => Promise<void>;
}

const PLAYER_NAMES = ['Red', 'Blue', 'Green', 'Yellow'];

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: null,
  settings: DEFAULT_SETTINGS,
  stats: DEFAULT_STATS,
  isLoading: false,

  startNewGame: (playerCount, aiPlayers, difficulty) => {
    const players = Array.from({ length: playerCount }, (_, i) => {
      const isAI = aiPlayers.includes(i);
      return createPlayer(i as PlayerIndex, PLAYER_NAMES[i], isAI, isAI ? difficulty : undefined);
    });

    const gameState = createInitialGameState(players);
    set({ gameState });
    get().saveGame();
  },

  rollDiceAction: () => {
    const { gameState } = get();
    if (!gameState) return;
    if (gameState.turnPhase !== 'roll') return;
    if (gameState.phase !== 'playing') return;
    // Don't allow human to roll during AI turn
    if (gameState.players[gameState.currentPlayer].isAI) return;

    const dice = rollDice();
    const newState = applyDiceRoll(gameState, dice);
    set({ gameState: newState });
    get().saveGame();
  },

  moveTokenAction: (tokenId: TokenIndex) => {
    const { gameState } = get();
    if (!gameState) return;
    if (gameState.turnPhase !== 'move') return;
    if (!gameState.movableTokens.includes(tokenId)) return;
    if (gameState.phase !== 'playing') return;

    const newState = applyMove(gameState, tokenId);
    set({ gameState: newState });

    // Update stats if game finished
    if (newState.phase === 'finished') {
      const won = newState.winner === 0; // Player 0 is human
      get().updateStats(won, newState);
    }

    get().saveGame();
  },

  triggerAITurn: () => {
    const { gameState } = get();
    if (!gameState) return;
    if (gameState.phase !== 'playing') return;

    const currentPlayer = gameState.players[gameState.currentPlayer];
    if (!currentPlayer.isAI) return;

    if (gameState.turnPhase === 'roll') {
      // AI rolls dice
      const dice = rollDice();
      const afterRoll = applyDiceRoll(gameState, dice);
      set({ gameState: afterRoll });

      if (afterRoll.phase === 'finished') {
        const won = afterRoll.winner === 0;
        get().updateStats(won, afterRoll);
        get().saveGame();
        return;
      }

      if (afterRoll.turnPhase === 'move' && afterRoll.movableTokens.length > 0) {
        // AI picks move after a short delay for UX
        setTimeout(() => {
          const state = get().gameState;
          if (!state || state.phase !== 'playing') return;
          // Make sure it's still the same AI's turn
          if (!state.players[state.currentPlayer].isAI) return;
          if (state.turnPhase !== 'move') return;

          const aiMove = getAIMove(
            state,
            state.currentPlayer,
            state.diceValue!,
            currentPlayer.difficulty || 'medium'
          );
          if (aiMove) {
            const afterMove = applyMove(state, aiMove.tokenId);
            set({ gameState: afterMove });

            if (afterMove.phase === 'finished') {
              const won = afterMove.winner === 0;
              get().updateStats(won, afterMove);
            }

            get().saveGame();
          }
        }, 500);
      } else {
        // No moves available or turn passed
        get().saveGame();
      }
    }
  },

  resetGame: () => {
    set({ gameState: null });
    AsyncStorage.removeItem(SAVE_KEY).catch(() => {});
  },

  saveGame: async () => {
    const { gameState } = get();
    if (!gameState) return;
    try {
      await AsyncStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
    } catch (e) {
      console.error('Failed to save game:', e);
    }
  },

  loadSavedGame: async () => {
    try {
      const saved = await AsyncStorage.getItem(SAVE_KEY);
      if (saved) {
        const gameState = JSON.parse(saved) as GameState;
        if (gameState.phase === 'playing') {
          set({ gameState });
          return true;
        }
      }
    } catch (e) {
      console.error('Failed to load game:', e);
    }
    return false;
  },

  updateSettings: (newSettings) => {
    const updated = { ...get().settings, ...newSettings };
    set({ settings: updated });
    AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated)).catch(() => {});
  },

  loadSettings: async () => {
    try {
      const saved = await AsyncStorage.getItem(SETTINGS_KEY);
      if (saved) {
        set({ settings: { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } });
      }
    } catch (e) {
      console.error('Failed to load settings:', e);
    }
  },

  loadStats: async () => {
    try {
      const saved = await AsyncStorage.getItem(STATS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure fastestWin is Infinity if it was stored as null/undefined
        if (!parsed.fastestWin || parsed.fastestWin === null) {
          parsed.fastestWin = Infinity;
        }
        set({ stats: { ...DEFAULT_STATS, ...parsed } });
      }
    } catch (e) {
      console.error('Failed to load stats:', e);
    }
  },

  updateStats: async (won, gameState) => {
    const stats = { ...get().stats };
    stats.gamesPlayed++;
    if (won) stats.gamesWon++;
    else stats.gamesLost++;

    const totalCaptures = gameState.players.reduce((sum, p) => sum + p.stats.captures, 0);
    stats.totalCaptures += totalCaptures;

    const totalMoves = gameState.players.reduce((sum, p) => sum + p.stats.totalMoves, 0);
    stats.totalMoves += totalMoves;

    const duration = Math.floor((Date.now() - gameState.gameStartTime) / 1000);
    if (duration > stats.longestGame) stats.longestGame = duration;
    if (won && duration < stats.fastestWin) stats.fastestWin = duration;

    set({ stats });
    try {
      // Store fastestWin as a number (replace Infinity with 0 for JSON)
      const toStore = { ...stats, fastestWin: stats.fastestWin === Infinity ? 0 : stats.fastestWin };
      await AsyncStorage.setItem(STATS_KEY, JSON.stringify(toStore));
    } catch (e) {
      console.error('Failed to save stats:', e);
    }
  },
}));
