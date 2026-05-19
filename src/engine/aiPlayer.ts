import { GameState, PlayerIndex, Difficulty } from '../constants/types';
import { ValidMove, getValidMoves } from './moveValidator';
import { stepToAbsolutePosition, HOME_ENTRY_STEP } from './pathMapper';

export function getAIMove(
  state: GameState,
  playerIndex: PlayerIndex,
  diceValue: number,
  difficulty: Difficulty
): ValidMove | null {
  const moves = getValidMoves(state, playerIndex, diceValue);
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];

  switch (difficulty) {
    case 'easy':
      return getEasyMove(moves);
    case 'medium':
      return getMediumMove(state, playerIndex, moves, diceValue);
    case 'hard':
      return getHardMove(state, playerIndex, moves, diceValue);
    default:
      return getEasyMove(moves);
  }
}

// Easy: random valid move
function getEasyMove(moves: ValidMove[]): ValidMove {
  return moves[Math.floor(Math.random() * moves.length)];
}

// Medium: prioritize captures > finishing > advancing furthest
function getMediumMove(
  state: GameState,
  playerIndex: PlayerIndex,
  moves: ValidMove[],
  diceValue: number
): ValidMove {
  // 1. Win if possible
  const winMove = moves.find(m => m.willFinish);
  if (winMove) return winMove;

  // 2. Capture if possible
  const captureMove = moves.find(m => m.willCapture);
  if (captureMove) return captureMove;

  // 3. Move token out of base
  const startMove = moves.find(m => m.from === -1);
  if (startMove && diceValue === 6) return startMove;

  // 4. Advance furthest token
  return advanceFurthest(moves, playerIndex);
}

// Hard: strategic - capture threats, protect tokens, rush home
function getHardMove(
  state: GameState,
  playerIndex: PlayerIndex,
  moves: ValidMove[],
  diceValue: number
): ValidMove {
  // Score each move and pick highest
  const scored = moves.map(m => ({
    move: m,
    score: scoreMoveHard(state, playerIndex, m, diceValue),
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored[0].move;
}

function scoreMoveHard(
  state: GameState,
  playerIndex: PlayerIndex,
  move: ValidMove,
  diceValue: number
): number {
  let score = 0;

  // Win = highest priority
  if (move.willFinish) return 10000;

  // Capture = very high
  if (move.willCapture) {
    score += 500;
    // Bonus if captured token was far advanced
    const capturedToken = state.players[move.capturedPlayer!].tokens[move.capturedToken!];
    score += capturedToken.position * 2;
  }

  // Move out of base
  if (move.from === -1) score += 200;

  // Advance on home path
  if (move.to > HOME_ENTRY_STEP) score += 300 + (move.to - HOME_ENTRY_STEP) * 50;

  // Progress (further along = better)
  score += move.to * 3;

  // Safety: avoid dangerous cells

  const threatened = isThreatenedPosition(state, playerIndex, move.to);
  if (threatened) score -= 150;

  // Prefer moving tokens that are further back (spread risk)
  if (move.from > 0 && move.from < HOME_ENTRY_STEP) {
    score += Math.floor(move.from / 10) * 10;
  }

  return score;
}

function isThreatenedPosition(state: GameState, playerIndex: PlayerIndex, step: number): boolean {
  const absPos = stepToAbsolutePosition(playerIndex, step);

  for (let pIdx = 0; pIdx < state.players.length; pIdx++) {
    if (pIdx === playerIndex) continue;
    const player = state.players[pIdx];
    for (const token of player.tokens) {
      if (token.position === -1 || token.isHome || token.position > HOME_ENTRY_STEP) continue;
      // Check if opponent can reach this position with dice 1-6
      for (let dice = 1; dice <= 6; dice++) {
        const opponentNewStep = token.position + dice;
        if (opponentNewStep <= HOME_ENTRY_STEP) {
          const opponentAbs = stepToAbsolutePosition(pIdx as PlayerIndex, opponentNewStep);
          if (opponentAbs === absPos) return true;
        }
      }
    }
  }
  return false;
}

function advanceFurthest(moves: ValidMove[], playerIndex: PlayerIndex): ValidMove {
  // Sort by destination (descending), pick furthest
  return moves.reduce((best, m) => (m.to > best.to ? m : best), moves[0]);
}
