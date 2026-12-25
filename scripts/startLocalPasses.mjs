// Runs the Guest Pass backend on its own ports, so it works while Piyali's
// emulators hold the usual ones. .env.development.local points the site here
// with PASSES_PROXY_TARGET. Stop it with Ctrl-C to keep the test codes.
import { spawn } from "node:child_process";
import { childEnv } from "./emulatorEnv.mjs";

const firebase = spawn(
  "firebase",
  [
    "emulators:start",
    "--config",
    "firebase.passes.json",
    "--only",
    "firestore,functions",
    "--import",
    ".firebase-passes-data",
    "--export-on-exit",
  ],
  { env: childEnv, stdio: "inherit" },
);

// Ctrl-C reaches Firebase too; wait for it to save before leaving.
process.on("SIGINT", () => {});
process.on("SIGTERM", () => firebase.kill("SIGTERM"));
firebase.once("error", (error) => {
  console.error(`Unable to start Firebase emulators: ${error.message}`);
  process.exitCode = 1;
});
firebase.once("exit", (code) => {
  process.exitCode = code || 0;
});
