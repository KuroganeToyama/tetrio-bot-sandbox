// Developer settings: which strategy the bot plays, and how fast.

import type { StrategyName } from "./strategies";

interface BotConfig {
  strategy: StrategyName;
  /** Pieces per second. */
  pps: number;
}

/** Configure this to choose what strategy the bot plays. */
export const botConfig: BotConfig = {
  strategy: "example",
  pps: 2
};
