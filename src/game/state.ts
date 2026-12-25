// Reads the live engine into the plain GameState that strategies receive.

import type { Engine } from "@haelp/teto/engine";
import type { GameState } from "../strategy";

const QUEUE_PREVIEW = 5;

/** Copy what a strategy needs out of the live engine. */
export function readState(engine: Engine): GameState {
  return {
    frame: engine.frame,
    width: engine.board.width,
    height: engine.board.height,
    board: engine.board.state.map((row) => [...row]),
    current: engine.falling.symbol,
    currentY: engine.falling.y,
    held: engine.held,
    canHold: engine.misc.allowed.hold && !engine.holdLocked,
    canRotate180: engine.misc.allowed.spin180,
    queue: engine.queue.slice(0, QUEUE_PREVIEW),
    pendingGarbage: engine.garbageQueue.size,
    combo: engine.stats.combo,
    b2b: engine.stats.b2b
  };
}
