// The contract between the bot and a strategy: what a strategy receives (GameState) and returns (Key[]).

import type { Mino, Tile } from "@haelp/teto/engine";

/** One key tap. Taps are executed in order, starting from the spawned piece. */
export type Key =
  | "moveLeft"
  | "moveRight"
  | "rotateCW"
  | "rotateCCW"
  | "rotate180"
  | "softDrop"
  | "hold"
  | "hardDrop";

/** A read-only view of the game at the moment a move is needed. */
export interface GameState {
  readonly frame: number;
  readonly width: number;
  /** Visible height. `board` also contains the hidden rows above it. */
  readonly height: number;
  /** board[y][x], with y = 0 at the bottom. null means empty. */
  readonly board: readonly (readonly Tile[])[];
  readonly current: Mino;
  /** Row of the top edge of the current piece's rotation box. Drops as the piece falls. */
  readonly currentY: number;
  readonly held: Mino | null;
  readonly canHold: boolean;
  readonly canRotate180: boolean;
  /** Upcoming pieces. queue[0] is next. */
  readonly queue: readonly Mino[];
  /** Garbage lines waiting to enter the board. */
  readonly pendingGarbage: number;
  readonly combo: number;
  readonly b2b: number;
}

export interface Strategy {
  /** Return the taps for one piece. The last tap must be "hardDrop". */
  decide(state: GameState): Key[] | Promise<Key[]>;
  /** Release workers, processes etc. Called once when the round ends. */
  dispose?(): void;
}

/** Called once per round, so a strategy never carries state between rounds. */
export type StrategyFactory = () => Strategy;
