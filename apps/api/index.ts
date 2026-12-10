import { app } from "./app";
import { env } from "./lib/env";
import { kickWorker } from "./services/worker.service";

app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
  kickWorker(); // pick up jobs an earlier run of the server left unfinished
});
