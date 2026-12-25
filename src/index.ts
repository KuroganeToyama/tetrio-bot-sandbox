// Entry point: logs in, attaches the bot, and hosts a private room.

import { Client } from "@haelp/teto";
import { attachBot } from "./bot";
import { botConfig } from "./bot.config";
import { clientOptions } from "./client-options";
import { strategies } from "./strategies";

const client = await Client.create(clientOptions());
attachBot(client, { pps: botConfig.pps, createStrategy: strategies[botConfig.strategy] });

const room = await client.rooms.create("private");
await room.update({ index: "autoStart", value: 15 });
console.info(`Joined room ${room.id}, playing "${botConfig.strategy}" at ${botConfig.pps} pps`);

process.once("SIGINT", async () => {
  await client.destroy();
  process.exit(0);
});
