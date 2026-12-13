import { createServer } from "node:http";
import { promisify } from "node:util";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { secure, blocked, servePrivate } from "./private.mjs";

const derive = promisify(scrypt);
import {
  Sessions,
  sessionCookie as cookie,
  sessionReply,
  cookieName,
} from "./sessions.mjs";
const keyFile = new URL("../.will-local/owner.json", import.meta.url);
async function hash(passphrase, salt) {
  return derive(passphrase, salt, 64, {
    N: 131072,
    r: 8,
    p: 1,
    maxmem: 192 * 1024 * 1024,
  });
}
export async function verifier(passphrase) {
  if (passphrase.length < 15 || passphrase.length > 256 || !passphrase.trim())
    throw Error("Choose a passphrase of 15 to 256 characters.");
  const salt = randomBytes(16).toString("hex");
  return { salt, check: (await hash(passphrase, salt)).toString("hex") };
}
async function enroll() {
  try {
    const stored = JSON.parse(await readFile(keyFile, "utf8"));
    if (
      !/^[a-f0-9]{32}$/.test(stored.salt) ||
      !/^[a-f0-9]{128}$/.test(stored.check)
    )
      throw Error("Owner verifier invalid. Server will not start.");
    return stored;
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  if (!process.stdin.isTTY || !process.stdout.isTTY)
    throw Error("First run requires an interactive local terminal.");
  const silent = new Writable({
    write(_chunk, _encoding, done) {
      done();
    },
  });
  const prompt = createInterface({
    input: process.stdin,
    output: silent,
    terminal: true,
    historySize: 0,
  });
  let result;
  try {
    process.stdout.write(
      "WILL OS · First-time local setup. Use a unique passphrase. Input is hidden.\nChoose 15–256 characters: ",
    );
    const first = await prompt.question("");
    process.stdout.write("\nRepeat passphrase: ");
    const second = await prompt.question("");
    process.stdout.write("\n");
    if (first !== second) throw Error("Passphrases differ. Nothing was saved.");
    result = await verifier(first);
  } finally {
    try {
      prompt.close();
    } catch {
      throw Error(
        "Console input could not be restored. Nothing was saved. Close this window and run in a normal terminal.",
      );
    }
  }
  await mkdir(new URL(".", keyFile), { recursive: true, mode: 0o700 });
  await writeFile(keyFile, JSON.stringify(result), {
    mode: 0o600,
    flag: "wx",
  });
  return result;
}
const assets = {
  async fetch(req) {
    const path = new URL(req.url).pathname;
    try {
      const bytes = await readFile(
        new URL("../dist/sanctuary" + path, import.meta.url),
      );
      const type = path.endsWith(".html")
        ? "text/html;charset=utf-8"
        : path.endsWith(".js")
          ? "text/javascript"
          : "text/css";
      return new Response(req.method === "HEAD" ? null : bytes, {
        headers: { "Content-Type": type },
      });
    } catch {
      return blocked(404);
    }
  },
};
const redirect = (path, cookie) =>
  secure(
    new Response(null, {
      status: 303,
      headers: { Location: path, ...(cookie ? { "Set-Cookie": cookie } : {}) },
    }),
  );
/**
 * @param {{salt:string,check:string}} credentials
 * @param {number} [port]
 * @param {()=>number} [now]
 * @param {import("./codex-room.mjs").CodexRoom} [room]
 */
export function ownerServer(
  { salt, check },
  port = 4175,
  now = Date.now,
  room = undefined,
) {
  const origin =
    (room ? "http://codex.localhost:" : "http://sanctuary.localhost:") + port;
  const home = room ? "/app/lab/codex" : "/app";
  const book = new Sessions([], undefined, now);
  const fresh = new Map();
  const sweep = () => {
    const valid = (id) =>
      book.records.some(
        (s) =>
          s.id === id &&
          s.hash &&
          s.absolute > now() &&
          s.last + 7200000 > now(),
      );
    room?.tick(valid);
    for (const id of fresh.keys()) if (!valid(id)) fresh.delete(id);
  };
  let attempts = [],
    pending = false;
  async function login(error = "", status = 200) {
    let html = await readFile(new URL("./login.html", import.meta.url), "utf8");
    if (room)
      html = html
        .replace("The Sanctuary</h1>", "Codex Command Center</h1>")
        .replace(
          "Sign in to your private workspace on this computer.",
          "Enter the temporary code in your local WILL OS terminal. Never enter your Cloudflare or ChatGPT password here.",
        )
        .replace("Owner passphrase", "Local pairing code")
        .replace(
          'autocomplete="current-password"',
          'autocomplete="one-time-code"',
        )
        .replace(/<label>Device name[\s\S]*?<p role="alert"/, '<p role="alert"')
        .replace("24 hours · 2h idle lock", "Closes with your terminal");
    return secure(
      new Response(html.replace("<!--notice-->", error), {
        status,
        headers: { "Content-Type": "text/html;charset=utf-8" },
      }),
    );
  }
  async function handle(req) {
    if (
      req.headers.host !== origin.slice(7) ||
      req.url[0] !== "/" ||
      req.url.startsWith("//")
    )
      return blocked();
    const url = new URL(req.url, origin);
    if (url.origin !== origin) return blocked();
    const path = url.pathname;
    const id = req.headers.cookie
      ?.split(/;\s*/)
      .find((k) => k.startsWith(cookieName + "="))
      ?.slice(cookieName.length + 1);
    const active = book.find(id);
    if (req.method === "POST") {
      if (
        req.headers.origin !== origin ||
        ![undefined, "same-origin"].includes(req.headers["sec-fetch-site"])
      )
        return blocked();
      if (path === "/auth/logout") {
        book.logout(id);
        sweep();
        return secure(
          new Response(null, {
            status: 204,
            headers: { "Set-Cookie": cookie("") },
          }),
        );
      }
      if (room && path === "/api/codex") {
        if (!active) return blocked(401);
        if (
          url.search ||
          req.headers["content-type"] !== "application/json" ||
          req.headers["x-will-intent"] !== "codex"
        )
          return blocked();
        const parts = [];
        let size = 0;
        for await (const chunk of req) {
          if ((size += chunk.length) > 80000) return blocked(413);
          parts.push(chunk);
        }
        let payload;
        try {
          payload = JSON.parse(Buffer.concat(parts).toString());
        } catch {
          return blocked(400);
        }
        if (!book.find(id)) return blocked(401);
        if (payload?.action === "start" && (fresh.get(active.id) ?? 0) <= now())
          return blocked(428);
        const result = room.handle(active.id, payload);
        if (result.error) return blocked(result.error);
        return secure(Response.json(result));
      }
      if (
        url.search ||
        !["/login", "/auth/activity", "/auth/confirm", "/auth/revoke"].includes(
          path,
        ) ||
        !req.headers["content-type"]?.startsWith(
          "application/x-www-form-urlencoded",
        )
      )
        return blocked();
      if (path !== "/login" && !active) return blocked(401);
      if (path === "/auth/activity") return sessionReply(book.activity(id));
      attempts = attempts.filter((t) => t > now() - 60000);
      const parts = [];
      let length = 0;
      for await (const chunk of req) {
        length += chunk.length;
        if (length > 4096) return blocked(413);
        parts.push(chunk);
      }
      const fields = new URLSearchParams(Buffer.concat(parts).toString());
      const password = fields.get("passphrase") || "";
      if (pending || attempts.length >= 5)
        return login("Please wait a minute before trying again.", 429);
      pending = true;
      attempts.push(now());
      try {
        if (
          password.length > 256 ||
          !timingSafeEqual(
            await hash(password, salt),
            Buffer.from(check, "hex"),
          )
        )
          return login("Passphrase did not match. Try again.", 401);
        attempts = [];
        if (path !== "/login") {
          const target = fields.get("target");
          if (path === "/auth/revoke" && !target) return blocked(400);
          const result = book.confirm(
            id,
            path === "/auth/revoke" ? target : "",
          );
          if (room && !result.error && path === "/auth/confirm")
            fresh.set(active.id, now() + 300000);
          sweep();
          return sessionReply(result);
        }
        const result = book.login(
          id,
          !room && fields.get("remember") === "on",
          fields.get("label") || "",
        );
        if (room) fresh.set(book.find(result.token).id, now() + 300000);
        sweep();
        return redirect(home, cookie(result.token, result.seconds));
      } finally {
        pending = false;
      }
    }
    if (!["HEAD", "GET"].includes(req.method)) return blocked();
    if (path === "/login") return active ? redirect(home) : login();
    if (!active)
      return path === "/" || path === "/app" || path.startsWith("/app/")
        ? redirect("/login")
        : blocked(401);
    return servePrivate(
      new Request(url, { method: req.method }),
      assets,
      { ...book.info(id), ...(room ? { codexLocal: true } : {}) },
      "local",
    );
  }
  const server = createServer(async (req, res) => {
    try {
      const result = await handle(req);
      // Retain the origin on local form submissions. Never send a referrer cross-origin.
      result.headers.set("Referrer-Policy", "same-origin");
      res.writeHead(result.status, Object.fromEntries(result.headers));
      res.end(
        req.method === "HEAD"
          ? undefined
          : Buffer.from(await result.arrayBuffer()),
      );
    } catch {
      if (!res.headersSent) res.writeHead(500, { "Cache-Control": "no-store" });
      res.end();
    }
  });
  if (room) {
    const timer = setInterval(sweep, 1000).unref();
    server.once("close", () => {
      clearInterval(timer);
      room.reset();
    });
  }
  return server.listen(port, "127.0.0.1", () =>
    console.log("The Sanctuary · " + origin + home),
  );
}
if (import.meta.main) {
  try {
    ownerServer(await enroll()).on("error", () => {
      console.error(
        "Local port 4175 is unavailable. Close your previous Sanctuary server and try again.",
      );
      process.exitCode = 1;
    });
  } catch (error) {
    console.error(
      error.code ? "Unable to open local owner settings." : error.message,
    );
    process.exitCode = 1;
  }
}
