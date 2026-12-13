import { randomBytes } from "node:crypto";
import { execFile } from "node:child_process";
import { access } from "node:fs/promises";
import { ownerServer, verifier } from "./owner.mjs";
import { CodexRoom } from "./codex-room.mjs";

// This secret belongs to one interactive launch. Never emit it in a build or log.
if (!process.stdout.isTTY || !process.stdin.isTTY) {
  console.error("Start the companion in a private interactive terminal.");
  process.exitCode = 1;
} else {
  await access(new URL("../dist/sanctuary/index.html", import.meta.url));
  const code = "will_pair_" + randomBytes(15).toString("base64url");
  const room = new CodexRoom();
  const server = ownerServer(await verifier(code), 4178, Date.now, room);
  server.once("listening", () => {
    console.log(
      "\nWILL OS · Local Codex\nPairing code for this window only\n\n   " +
        code +
        "\n\nEnter it only at http://codex.localhost:4178/login\nKeep this terminal open. Press Ctrl+C to disconnect. Never share this code.",
    );
    if (process.platform === "win32" && process.argv.includes("--open"))
      execFile(
        "explorer.exe",
        ["http://codex.localhost:4178/login"],
        { windowsHide: true },
        () => {},
      );
  });
  server.once("error", () => {
    console.error("Port 4178 unavailable. Check the existing terminal.");
    process.exitCode = 1;
  });
  for (const event of ["SIGINT", "SIGTERM"])
    process.once(event, () => {
      room.reset();
      server.close();
      server.closeAllConnections();
    });
  process.once("exit", () => room.reset());
}
