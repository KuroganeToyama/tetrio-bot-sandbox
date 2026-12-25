// Connects a strategy to the client: starts a fresh one each round and cleans up when the round ends.

import type { Client } from "@haelp/teto";
import { createTick } from "./game/tick";
import type { Strategy, StrategyFactory } from "./strategy";

export interface BotOptions {
  pps: number;
  createStrategy: StrategyFactory;
}

/** Play every round the client takes part in. */
export function attachBot(client: Client, { pps, createStrategy }: BotOptions): void {
  if (!(pps > 0)) {
    throw new Error(`pps must be positive, got ${pps}`);
  }
  let strategy: Strategy | null = null;

  const endRound = () => {
    strategy?.dispose?.();
    strategy = null;
  };

  client.on("client.game.round.start", ([setTick]) => {
    endRound();
    strategy = createStrategy();
    setTick(createTick(strategy, pps));
  });
  client.on("client.game.over", endRound);
  client.on("client.game.round.end", endRound);

  client.on("client.error", (message) => console.error("TETR.IO error:", message));
  client.on("client.dead", (reason) => {
    endRound();
    console.error("Disconnected:", reason);
  });
}
