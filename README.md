# TETR.IO bot sandbox

A skeleton for building TETR.IO bots. It handles login, rooms, timing and key presses, so you only write the strategy. That is, given the current game state, where should this piece go?

Built on [Triangle.js](https://github.com/halp1/triangle) (`@haelp/teto`).

> **Use an official TETR.IO bot account.** Running a bot on your regular account WILL result in you being banned.

## Run the bot

You need a recent LTS version of Node.js (22 or newer).

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example settings, then fill in either the token or the username and password of your bot account:

   ```bash
   cp .env.example .env
   ```

3. Start the bot:

   ```bash
   npm start
   ```

4. Join the private room whose ID is printed. The game is set to start automatically after 15 seconds.

Press Ctrl+C to stop the bot.

## Add your own strategy

1. Copy `src/strategies/example.ts` to a new file, such as `src/strategies/my-bot.ts`, and rename its function to `createMyBotStrategy`.

2. Change `evaluate()` to score placements your way (lower is better), or rewrite `decide()` completely. It must return a list of key taps ending in `"hardDrop"`.

3. Register it in `src/strategies/index.ts`:

   ```ts
   import { createMyBotStrategy } from "./my-bot";

   export const strategies = {
     example: createExampleStrategy,
     "my-bot": createMyBotStrategy
   } satisfies Record<string, StrategyFactory>;
   ```

4. Select it in `src/bot.config.ts`, where you can also set the speed in pieces per second:

   ```ts
   export const botConfig: BotConfig = {
     strategy: "my-bot",
     pps: 2
   };
   ```

5. Check for type errors, then restart the bot:

   ```bash
   npm run typecheck
   npm start
   ```

To switch strategies later, change only the name in `src/bot.config.ts`.

## Where to look

- `src/strategy.ts`: what a strategy receives and returns
- `src/game/placement.ts`: helpers such as `reachablePlacements()` and `placementKeys()`
