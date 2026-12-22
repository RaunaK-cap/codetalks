import { prisma } from "@repo/db";
import { app } from "./app";
import { env } from "./lib/env";
import { kickWorker, stopWorker } from "./services/worker.service";

const server = app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
  kickWorker(); // pick up jobs an earlier run of the server left unfinished
});

// The host sends SIGTERM before it stops or replaces the container.
const DRAIN_MS = 8_000; // Docker waits 10 seconds before it kills the process

let stopping = false;
async function shutDown(signal: string) {
  if (stopping) return;
  stopping = true;
  console.log(`${signal}: finishing up`);
  server.close(); // no new connections; requests already here still get their answer
  try {
    await stopWorker(DRAIN_MS);
    await prisma.$disconnect();
  } catch (error) {
    console.error("shutdown:", error);
  }
  process.exit(0);
}

process.on("SIGTERM", () => void shutDown("SIGTERM"));
process.on("SIGINT", () => void shutDown("SIGINT"));
