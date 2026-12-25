// The per-frame loop: decides when a move is due, asks the strategy for taps, and converts them to key events.

import { Utils, type Types } from "@haelp/teto";
import type { Strategy } from "../strategy";
import { readState } from "./state";

const FPS = 60;

/** Build the per-frame callback: decides when to move and asks the strategy how. */
export function createTick(strategy: Strategy, pps: number): Types.Game.Tick.Func {
  const interval = FPS / pps;
  let nextMove = interval;

  return async ({ engine }) => {
    if (engine.frame < nextMove) {
      return {};
    }
    // Accumulating keeps the average right when 60 / pps is not a whole number.
    nextMove += interval;

    try {
      const taps = await strategy.decide(readState(engine));
      if (taps.at(-1) !== "hardDrop") {
        throw new Error("Strategy move must end with hardDrop");
      }
      const keys = Utils.BotWrapper.frames(engine, taps);
      // Never start a move while keys from this one are still queued.
      nextMove = Math.max(nextMove, keys.at(-1)!.frame + 1);
      return { keys };
    } catch (error) {
      // An error thrown from a tick would be an unhandled rejection and end the process.
      console.error(`Move skipped on frame ${engine.frame}:`, error);
      return {};
    }
  };
}
