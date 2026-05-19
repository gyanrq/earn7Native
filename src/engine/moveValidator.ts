import { GameState, PlayerIndex, TokenIndex } from '../constants/types';
import { stepToAbsolutePosition, HOME_ENTRY_STEP, isSafePosition } from './pathMapper';

export interface ValidMove {
  tokenId: TokenIndex;
  from: number;
  to: number;
  willCapture: boolean;
  capturedPlayer?: PlayerIndex;
  capturedToken?: TokenIndex;
  willFinish: boolean;
}

export function getValidMoves(
  state: GameState,
  playerIndex: PlayerIndex,
  diceValue: number
): ValidMove[] {
  const player = state.players[playerIndex];
  const validMoves: ValidMove[] = [];

  for (let tokenId = 0; tokenId < 4; tokenId++) {
    const token = player.tokens[tokenId];
    if (token.isHome) continue;

    // ── Token in yard ──────────────────────────────────────────
    if (token.position === -1) {
      if (diceValue === 6) {
        // Check if starting cell is blocked by 2+ own tokens
        const blocked = isBlockedByOwn(state, playerIndex, 0, tokenId as TokenIndex);
        if (!blocked) {
          const captureInfo = checkCapture(state, playerIndex, 0);
          validMoves.push({
            tokenId: tokenId as TokenIndex,
            from: -1,
            to: 0,
            willCapture: captureInfo?.willCapture ?? false,
            capturedPlayer: captureInfo?.capturedPlayer,
            capturedToken: captureInfo?.capturedToken,
            willFinish: false,
          });
        }
      }
      continue;
    }

    // ── Token on home path (steps HOME_ENTRY_STEP+1 to HOME_ENTRY_STEP+6) ──
    if (token.position > HOME_ENTRY_STEP) {
      const homeStep = token.position - HOME_ENTRY_STEP; // 1-6
      const newHomeStep = homeStep + diceValue;
      if (newHomeStep === 6) {
        // Exact finish
        validMoves.push({
          tokenId: tokenId as TokenIndex,
          from: token.position,
          to: HOME_ENTRY_STEP + 6,
          willCapture: false,
          willFinish: true,
        });
      } else if (newHomeStep < 6) {
        // Move forward on home path
        validMoves.push({
          tokenId: tokenId as TokenIndex,
          from: token.position,
          to: token.position + diceValue,
          willCapture: false,
          willFinish: false,
        });
      }
      // newHomeStep > 6 → overshoot, cannot move
      continue;
    }

    // ── Token on main path ─────────────────────────────────────
    const newStep = token.position + diceValue;

    if (newStep > HOME_ENTRY_STEP) {
      // Entering home path
      const overshoot = newStep - HOME_ENTRY_STEP;
      if (overshoot <= 6) {
        validMoves.push({
          tokenId: tokenId as TokenIndex,
          from: token.position,
          to: HOME_ENTRY_STEP + overshoot,
          willCapture: false,
          willFinish: overshoot === 6,
        });
      }
      // overshoot > 6: cannot move this token
      continue;
    }

    const blocked = isBlockedByOwn(state, playerIndex, newStep, tokenId as TokenIndex);
    if (!blocked) {
      const captureInfo = checkCapture(state, playerIndex, newStep);
      validMoves.push({
        tokenId: tokenId as TokenIndex,
        from: token.position,
        to: newStep,
        willCapture: captureInfo?.willCapture ?? false,
        capturedPlayer: captureInfo?.capturedPlayer,
        capturedToken: captureInfo?.capturedToken,
        willFinish: false,
      });
    }
  }

  return validMoves;
}

// A cell is blocked if 2 or more of own tokens occupy it (blockade rule)
function isBlockedByOwn(
  state: GameState,
  playerIndex: PlayerIndex,
  newStep: number,
  excludeTokenId: TokenIndex
): boolean {
  const player = state.players[playerIndex];
  const absNew = stepToAbsolutePosition(playerIndex, newStep);
  let count = 0;
  for (let i = 0; i < 4; i++) {
    if (i === excludeTokenId) continue;
    const t = player.tokens[i];
    if (t.position === -1 || t.isHome) continue;
    if (t.position > HOME_ENTRY_STEP) continue;
    const abs = stepToAbsolutePosition(playerIndex, t.position);
    if (abs === absNew) count++;
  }
  return count >= 2;
}

function checkCapture(
  state: GameState,
  movingPlayer: PlayerIndex,
  newStep: number
): { willCapture: boolean; capturedPlayer?: PlayerIndex; capturedToken?: TokenIndex } | null {
  const absNew = stepToAbsolutePosition(movingPlayer, newStep);

  // Cannot capture on safe positions
  if (isSafePosition(absNew)) {
    return { willCapture: false };
  }

  // Also safe: own start position (relative step 0 = absolute start)
  // Already handled by isSafePosition for all 4 players

  for (let pIdx = 0; pIdx < state.players.length; pIdx++) {
    if (pIdx === movingPlayer) continue;
    const player = state.players[pIdx];
    for (let tIdx = 0; tIdx < 4; tIdx++) {
      const token = player.tokens[tIdx];
      if (token.position === -1 || token.isHome) continue;
      if (token.position > HOME_ENTRY_STEP) continue; // on home path, immune

      const abs = stepToAbsolutePosition(pIdx as PlayerIndex, token.position);
      if (abs === absNew) {
        // Check if opponent has a blockade (2 tokens) - can't capture a blockade
        const opponentCountOnCell = player.tokens.filter(
          (t2, t2Idx) =>
            t2Idx !== tIdx &&
            !t2.isHome &&
            t2.position !== -1 &&
            t2.position <= HOME_ENTRY_STEP &&
            stepToAbsolutePosition(pIdx as PlayerIndex, t2.position) === absNew
        ).length;
        
        if (opponentCountOnCell >= 1) {
          // Blockade: 2 opponent tokens on same cell, cannot capture
          return { willCapture: false };
        }

        return {
          willCapture: true,
          capturedPlayer: pIdx as PlayerIndex,
          capturedToken: tIdx as TokenIndex,
        };
      }
    }
  }

  return { willCapture: false };
}

export function hasAnyValidMove(
  state: GameState,
  playerIndex: PlayerIndex,
  diceValue: number
): boolean {
  return getValidMoves(state, playerIndex, diceValue).length > 0;
}
