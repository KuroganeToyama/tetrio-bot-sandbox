// Helpers for strategies: piece shapes, which placements are reachable, and turning a target placement (hold, rotation, column) into key taps.

import { tetrominoes, type Mino } from "@haelp/teto/engine";
import type { GameState, Key } from "../strategy";

export type Rotation = 0 | 1 | 2 | 3;

export interface Placement {
  /** Swap with the held piece first. */
  hold: boolean;
  /** Clockwise quarter turns from spawn. */
  rotation: Rotation;
  /** Board column of the piece's leftmost filled cell, after rotating. */
  x: number;
}

/** Filled cells of a piece as [x, y], with y pointing up, normalised to start at 0. */
export function pieceCells(piece: Mino, rotation: Rotation): [number, number][] {
  const cells = tetrominoes[piece]!.matrix.data[rotation]!;
  const minX = Math.min(...cells.map((c) => c[0]!));
  const maxY = Math.max(...cells.map((c) => c[1]!));
  return cells.map((c) => [c[0]! - minX, maxY - c[1]!]);
}

/** The piece that will be in play, taking hold into account. */
export function activePiece(state: GameState, hold: boolean): Mino {
  if (!hold) {
    return state.current;
  }
  const piece = state.held ?? state.queue[0];
  if (!piece) {
    throw new Error("Nothing to swap in from hold");
  }
  return piece;
}

/** Whether a piece fits on the board with its rotation box at the given column and row. */
function fits(state: GameState, piece: Mino, rotation: Rotation, boxX: number, boxY: number): boolean {
  return tetrominoes[piece]!.matrix.data[rotation]!.every(
    (cell) => state.board[boxY - cell[1]!]?.[boxX + cell[0]!] === null
  );
}

/** Whether the taps from placementKeys() get the piece to its column without hitting any blocks. */
export function isReachable(state: GameState, { hold, rotation, x }: Placement): boolean {
  const piece = activePiece(state, hold);
  const { w, data } = tetrominoes[piece]!.matrix;
  const spawnX = Math.floor((state.width - w) / 2);
  const targetX = x - Math.min(...data[rotation]!.map((c) => c[0]!));
  // A piece swapped in from hold starts at the top; the current one may have fallen already.
  const y = hold ? state.height + 2 : state.currentY;

  if (!fits(state, piece, 0, spawnX, y)) {
    return false;
  }
  if (rotation === 2 && !state.canRotate180 && !fits(state, piece, 1, spawnX, y)) {
    return false;
  }
  const step = targetX < spawnX ? -1 : 1;
  for (let boxX = spawnX; boxX !== targetX + step; boxX += step) {
    if (!fits(state, piece, rotation, boxX, y)) {
      return false;
    }
  }
  return true;
}

/** Every placement the piece can reach, with and without hold. */
export function reachablePlacements(state: GameState): Placement[] {
  const placements: Placement[] = [];
  for (const hold of state.canHold ? [false, true] : [false]) {
    for (const rotation of [0, 1, 2, 3] as Rotation[]) {
      const cells = pieceCells(activePiece(state, hold), rotation);
      const pieceWidth = Math.max(...cells.map(([x]) => x)) + 1;
      for (let x = 0; x <= state.width - pieceWidth; x++) {
        const placement = { hold, rotation, x };
        if (isReachable(state, placement)) {
          placements.push(placement);
        }
      }
    }
  }
  return placements;
}

/** Taps for a rotate, shift, hard drop placement. Use isReachable() to check the path is clear. */
export function placementKeys(state: GameState, { hold, rotation, x }: Placement): Key[] {
  const { w, data } = tetrominoes[activePiece(state, hold)]!.matrix;
  const spawnX = Math.floor((state.width - w) / 2);
  const leftmost = spawnX + Math.min(...data[rotation]!.map((c) => c[0]!));
  const shift = x - leftmost;

  const keys: Key[] = [];
  if (hold) {
    keys.push("hold");
  }
  if (rotation === 1) {
    keys.push("rotateCW");
  }
  if (rotation === 2) {
    keys.push(...(state.canRotate180 ? ["rotate180" as const] : ["rotateCW" as const, "rotateCW" as const]));
  }
  if (rotation === 3) {
    keys.push("rotateCCW");
  }
  for (let i = 0; i < Math.abs(shift); i++) {
    keys.push(shift < 0 ? "moveLeft" : "moveRight");
  }
  keys.push("hardDrop");
  return keys;
}
