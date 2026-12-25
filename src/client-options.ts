// Builds the TETR.IO client options: credentials from .env, user agent, and handling.

import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import type { ClientOptions } from "@haelp/teto/classes";

type Credentials = { token: string } | { username: string; password: string };

/** Read a variable, treating blanks and the .env.example placeholders as unset. */
function read(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value && !value.startsWith("your_tetrio_") ? value : undefined;
}

function credentials(): Credentials {
  const token = read("TETRIO_TOKEN");
  if (token) {
    return { token };
  }
  const username = read("TETRIO_USERNAME");
  const password = read("TETRIO_PASSWORD");
  if (username && password) {
    return { username, password };
  }
  throw new Error("Set TETRIO_TOKEN, or TETRIO_USERNAME and TETRIO_PASSWORD, in .env");
}

export function clientOptions(): ClientOptions {
  if (existsSync(".env")) {
    loadEnvFile();
  }
  return {
    ...credentials(),
    userAgent: "custom-bot/1.0.0",
    game: {
      handling: {
        arr: 0,
        das: 5,
        dcd: 0,
        sdf: 41,
        safelock: false,
        cancel: false,
        may20g: true,
        irs: "tap",
        ihs: "tap"
      }
    }
  };
}
