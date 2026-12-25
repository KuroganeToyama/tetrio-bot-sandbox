// The list of available strategies, by name. Register new strategies here.

import type { StrategyFactory } from "../strategy";
import { createExampleStrategy } from "./example";

/** Every strategy that can be selected by name. Add new ones here. */
export const strategies = {
  example: createExampleStrategy
} satisfies Record<string, StrategyFactory>;

export type StrategyName = keyof typeof strategies;
