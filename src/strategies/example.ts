// Placeholder strategy and template: tries every reachable placement and picks the lowest landing.

import type { GameState, Strategy } from "../strategy";
import { activePiece, pieceCells, placementKeys, reachablePlacements, type Placement } from "../game/placement";

/** Placeholder: lands each piece as low as possible. Copy this file to start a real strategy. */
export function createExampleStrategy(): Strategy {
  return {
    decide(state) {
      let best: Placement | null = null;
      let bestScore = Infinity;
      for (const placement of reachablePlacements(state)) {
        const score = evaluate(state, placement);
        if (score < bestScore) {
          [best, bestScore] = [placement, score];
        }
      }
      // Nothing is reachable when the stack is blocking the spawn area.
      return best ? placementKeys(state, best) : ["hardDrop"];
    }
  };
}

/** Replace this with real scoring. Lower is better. */
function evaluate(state: GameState, { hold, rotation, x }: Placement): number {
  const heights = Array.from({ length: state.width }, (_, column) =>
    state.board.findLastIndex((row) => row[column] !== null) + 1
  );
  const cells = pieceCells(activePiece(state, hold), rotation);
  const landing = Math.max(...cells.map(([cx, cy]) => heights[x + cx]! - cy));
  return cells.reduce((sum, [, cy]) => sum + landing + cy, 0);
}
