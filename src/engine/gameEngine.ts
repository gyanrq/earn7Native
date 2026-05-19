import {
  GameState, PlayerState, TokenState, PlayerIndex, TokenIndex,
  GamePhase, TurnPhase, MoveRecord, Difficulty
} from '../constants/types';
import { getValidMoves, ValidMove } from './moveValidator';
import { HOME_ENTRY_STEP } from './pathMapper';

// Create initial token state for a player
function createTokens(playerId: PlayerIndex): TokenState[] {
  return Array.from({ length: 4 }, (_, i) => ({
    playerId,
    tokenId: i as TokenIndex,
    position: -1,
    isHome: false,
  }));
}

// Create initial player state
export function createPlayer(
  id: PlayerIndex,
  name: string,
  isAI: boolean,
  difficulty?: Difficulty
): PlayerState {
  return {
    id,
    name,
    isAI,
    difficulty,
    tokens: createTokens(id),
    tokensHome: 0,
    isEliminated: false,
    consecutiveSixes: 0,
    stats: {
      captures: 0,
      totalMoves: 0,
      diceSixes: 0,
    },
  };
}

// Create initial game state
export function createInitialGameState(players: PlayerState[]): GameState {
  return {
    phase: 'playing',
    turnPhase: 'roll',
    currentPlayer: 0,
    players,
    diceValue: null,
    diceRolling: false,
    movableTokens: [],
    lastRolledSix: false,
    consecutiveSixes: 0,
    winner: null,
    rankings: [],
    moveHistory: [],
    turnCount: 0,
    gameStartTime: Date.now(),
  };
}

// Roll dice - returns 1-6
export function rollDice(): number {
  return Math.floor(Math.random() * 6) + 1;
}

// Apply dice roll to game state
export function applyDiceRoll(state: GameState, diceValue: number): GameState {
  const newState = deepClone(state);
  const player = newState.players[newState.currentPlayer];

  newState.diceValue = diceValue;
  newState.diceRolling = false;
  newState.lastRolledSix = diceValue === 6;

  if (diceValue === 6) {
    player.stats.diceSixes++;
    newState.consecutiveSixes++;
  } else {
    newState.consecutiveSixes = 0;
  }

  // Triple six rule: forfeit turn
  if (newState.consecutiveSixes >= 3) {
    newState.consecutiveSixes = 0;
    newState.turnPhase = 'roll';
    newState.diceValue = null;
    newState.lastRolledSix = false;
    return advanceTurn(newState);
  }

  // Find movable tokens
  const validMoves = getValidMoves(newState, newState.currentPlayer, diceValue);
  const movableTokenIds = [...new Set(validMoves.map(m => m.tokenId))];
  newState.movableTokens = movableTokenIds;

  if (movableTokenIds.length === 0) {
    // No moves possible - advance turn (unless rolled 6, still advance)
    return advanceTurn(newState);
  }

  newState.turnPhase = 'move';
  return newState;
}

// Apply a move to the game state
export function applyMove(state: GameState, tokenId: TokenIndex): GameState {
  const newState = deepClone(state);
  const currentPlayerIdx = newState.currentPlayer;
  const player = newState.players[currentPlayerIdx];
  const diceValue = newState.diceValue!;

  const validMoves = getValidMoves(newState, currentPlayerIdx, diceValue);
  const move = validMoves.find(m => m.tokenId === tokenId);
  if (!move) return state; // Invalid move - return unchanged state

  const token = player.tokens[tokenId];

  // Record move history
  const record: MoveRecord = {
    player: currentPlayerIdx,
    token: tokenId,
    from: token.position,
    to: move.to,
    dice: diceValue,
    timestamp: Date.now(),
  };

  // Apply capture BEFORE moving the token
  if (move.willCapture && move.capturedPlayer !== undefined && move.capturedToken !== undefined) {
    const capturedToken = newState.players[move.capturedPlayer].tokens[move.capturedToken];
    capturedToken.position = -1; // Send back to base
    capturedToken.isHome = false;
    player.stats.captures++;
    record.captured = {
      player: move.capturedPlayer,
      token: move.capturedToken,
    };
  }

  // Move token
  token.position = move.to;
  player.stats.totalMoves++;

  // Check if token reached home (exact finish only)
  if (move.willFinish || move.to >= HOME_ENTRY_STEP + 6) {
    token.position = HOME_ENTRY_STEP + 6; // normalize to win position
    token.isHome = true;
    player.tokensHome++;

    // Check if player won (all 4 tokens home)
    if (player.tokensHome === 4) {
      player.rank = newState.rankings.length + 1;
      newState.rankings.push(currentPlayerIdx);

      // Check if only 1 active player remains
      const activePlayers = newState.players.filter(
        p => !p.isEliminated && p.tokensHome < 4
      );
      if (activePlayers.length <= 1) {
        // Give last rank to remaining player
        const lastPlayer = activePlayers[0];
        if (lastPlayer) {
          lastPlayer.rank = newState.rankings.length + 1;
          newState.rankings.push(lastPlayer.id);
        }
        newState.winner = newState.rankings[0];
        newState.phase = 'finished';
      }
    }
  }

  newState.moveHistory.push(record);

  if (newState.phase === 'finished') {
    return newState;
  }

  // Extra turn on 6 or capture (standard Ludo rules)
  if (diceValue === 6 || move.willCapture) {
    newState.turnPhase = 'roll';
    newState.diceValue = null;
    newState.movableTokens = [];
    newState.lastRolledSix = false;
    // Same player gets another turn (do NOT reset consecutiveSixes here for six-tracking)
    return newState;
  }

  // Advance to next player
  return advanceTurn(newState);
}

// Advance to next player's turn
export function advanceTurn(state: GameState): GameState {
  const newState = deepClone(state);
  newState.turnCount++;
  newState.turnPhase = 'roll';
  newState.diceValue = null;
  newState.movableTokens = [];
  newState.consecutiveSixes = 0;
  newState.lastRolledSix = false;

  // Find next active player (skip finished/eliminated players)
  let nextPlayer = (newState.currentPlayer + 1) % newState.players.length;
  let attempts = 0;
  while (
    (newState.players[nextPlayer].isEliminated ||
     newState.players[nextPlayer].tokensHome === 4) &&
    attempts < newState.players.length
  ) {
    nextPlayer = (nextPlayer + 1) % newState.players.length;
    attempts++;
  }

  newState.currentPlayer = nextPlayer as PlayerIndex;
  return newState;
}

// Deep clone game state (safe JSON-based clone)
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

// Check if current player is AI
export function isCurrentPlayerAI(state: GameState): boolean {
  return state.players[state.currentPlayer].isAI;
}

// Get game duration in seconds
export function getGameDuration(state: GameState): number {
  return Math.floor((Date.now() - state.gameStartTime) / 1000);
}
