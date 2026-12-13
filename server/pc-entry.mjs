import { bridge } from "./pc-bridge.mjs";
import { CodexRoom } from "./codex-room.mjs";
const room = new CodexRoom();
const server = bridge({ room });
server.on("error", () => {
  console.error("Companion unavailable. Check whether port 4179 is in use.");
  process.exitCode = 1;
});
server.once("listening", () => console.log("WILL OS ready"));
function stop() {
  room.reset();
  server.close();
  server.closeAllConnections();
}
for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, stop);
process.once("exit", () => room.reset());
if (process.argv.includes("--tray")) {
  process.stdin.resume();
  process.stdin.once("end", stop);
}
