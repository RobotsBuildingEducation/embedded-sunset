// The Firestore emulator needs Java 21, which Homebrew keeps off the PATH.
import { spawnSync } from "node:child_process";
import { accessSync, constants } from "node:fs";

const javaHomes = [
  process.env.JAVA_HOME,
  "/opt/homebrew/opt/openjdk@21",
  "/usr/local/opt/openjdk@21",
  "/opt/homebrew/opt/openjdk",
  "/usr/local/opt/openjdk",
].filter(Boolean);

function hasExecutable(path) {
  try {
    accessSync(path, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function resolveJavaHome() {
  for (const javaHome of javaHomes) {
    if (hasExecutable(`${javaHome}/bin/java`)) return javaHome;
  }

  const javaCheck = spawnSync("java", ["-version"], { stdio: "ignore" });
  return javaCheck.status === 0 ? "" : null;
}

const javaHome = resolveJavaHome();
if (javaHome === null) {
  console.error(
    "Java 21 is required for the local Firestore emulator. Install OpenJDK 21 or set JAVA_HOME.",
  );
  process.exit(1);
}

export const childEnv = {
  ...process.env,
  ...(javaHome ? { JAVA_HOME: javaHome } : {}),
  PATH: javaHome
    ? `${javaHome}/bin:${process.env.PATH || ""}`
    : process.env.PATH,
};
