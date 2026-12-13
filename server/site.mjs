import { DurableObject } from "cloudflare:workers";
import { Buffer } from "node:buffer";
import {
  createHash,
  createPublicKey,
  randomBytes,
  timingSafeEqual,
  verify,
} from "node:crypto";
import { files, login } from "../dist/connected/files.mjs";
import { secure, blocked, servePrivate } from "./private.mjs";
import { derive, verifyPasswordRuntime } from "./password.mjs";

const lifetime = 30 * 60 * 1000;
const cookie = "__Host-will-owner";
const digest = (value) => createHash("sha256").update(value).digest("hex");
const matches = (a, b) =>
  timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));

// A single owner's login attempts, cookie revocation and enrollment are serialized.
// Never store the password, activation proof, raw session token or workspace data.
export class OwnerAccount extends DurableObject {
  // Do not run the expensive test on every public login request or cold start.
  enrollmentStatus() {
    const store = this.ctx.storage.kv;
    if (store.get("credential")) return true;
    if (store.get("setupCheck") !== "pbkdf2-js-v1") {
      activationKey(this.env.ACTIVATION_PUBLIC_KEY);
      verifyPasswordRuntime();
      store.put("setupCheck", "pbkdf2-js-v1");
    }
    return false;
  }
  stateFor(id) {
    const store = this.ctx.storage.kv;
    const session = store.get("session");
    return {
      enrolled: !!store.get("credential"),
      expires:
        id &&
        session &&
        session.expires > Date.now() &&
        matches(session.hash, digest(id))
          ? session.expires
          : 0,
    };
  }
  signOut(id) {
    if (this.stateFor(id).expires) this.ctx.storage.kv.delete("session");
  }
  signIn(phrase, proof, repeat) {
    const store = this.ctx.storage.kv,
      now = Date.now();
    const previous = (store.get("attempts") ?? []).filter(
      (t) => now - t < 60000,
    );
    if (previous.length >= 5) return { error: 429 };
    store.put("attempts", [...previous, now]);
    const credential = store.get("credential");
    if (phrase.length < 15 || phrase.length > 256 || !phrase.trim())
      return { error: 400 };
    if (!credential) {
      if (phrase !== repeat) return { error: 400 };
      if (!/^[A-Za-z0-9_-]{86}$/.test(proof)) return { error: 401 };
      const publicKey = activationKey(this.env.ACTIVATION_PUBLIC_KEY);
      if (
        !verify(
          null,
          Buffer.from("WILL OS / owner activation / v1"),
          publicKey,
          Buffer.from(proof, "base64url"),
        )
      )
        return { error: 401 };
      const salt = randomBytes(24).toString("hex");
      store.put("credential", { salt, check: derive(phrase, salt) });
    } else if (
      proof ||
      repeat ||
      !matches(derive(phrase, credential.salt), credential.check)
    ) {
      return { error: 401 };
    }
    const token = randomBytes(32).toString("base64url");
    const session = { hash: digest(token), expires: now + lifetime };
    store.put("session", session);
    store.delete("attempts");
    return { token };
  }
}

function activationKey(x) {
  return createPublicKey({
    format: "jwk",
    key: { kty: "OKP", crv: "Ed25519", x },
  });
}
function unavailable() {
  return secure(
    new Response(
      '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sign-in temporarily unavailable</title><main><h1>Sign-in temporarily unavailable</h1><p>Wait a moment, then reopen sign-in to check whether setup finished.</p><a href="/login">Reopen sign-in</a></main></html>',
      {
        status: 503,
        headers: {
          "Content-Type": "text/html;charset=utf-8",
          "Retry-After": "15",
          "X-Robots-Tag": "noindex, nofollow",
        },
      },
    ),
  );
}

function redirect(path, token) {
  const headers = new Headers({ Location: path });
  if (token) headers.set("Set-Cookie", sessionCookie(token));
  return secure(new Response(null, { status: 303, headers }));
}
function sessionCookie(token) {
  return (
    cookie +
    "=" +
    token +
    "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" +
    (token ? lifetime / 1000 : 0)
  );
}
function page(enrolled, status = 200) {
  const error =
    {
      400: "Choose a password of 15 to 256 characters. Make sure both entries match.",
      401: "Sign-in failed. Check your details and try again.",
      429: "Too many attempts. Wait a minute before trying again.",
    }[status] || "";
  const html = login
    .replace("on this computer.", "on this device.")
    .replace("Local only", '<a href="/">Public home</a>')
    .replace("Owner passphrase", enrolled ? "Password" : "Choose a password")
    .replace("<!--notice-->", error)
    .replace(
      "Sign in to your private workspace on this device.",
      enrolled
        ? "Sign in on a trusted device. Records stay in this browser after sign-out."
        : "Open Activate-Sanctuary.cmd on your Windows PC for the one-time code. Choose a password of at least 15 characters.",
    )
    .replace(
      "Enter workspace",
      enrolled ? "Enter workspace" : "Set password and enter",
    )
    .replace("current-password", enrolled ? "current-password" : "new-password")
    .replace('name="passphrase"', 'minlength="15" name="passphrase"')
    .replace("autofocus", enrolled ? "autofocus" : "")
    .replace(
      "<!--activation-->",
      enrolled
        ? ""
        : '<label>One-time setup code<input name="proof" type="password" autofocus required autocomplete="off" minlength="86" maxlength="86" spellcheck="false" /></label>',
    )
    .replace(
      "<!--repeat-->",
      enrolled
        ? ""
        : '<label>Repeat password<input name="repeat" type="password" required autocomplete="new-password" minlength="15" maxlength="256"/></label>',
    );
  const r = secure(
    new Response(html, {
      status,
      headers: { "Content-Type": "text/html;charset=utf-8" },
    }),
  );
  // Browsers must include Origin for the same-origin form POST.
  r.headers.set("Referrer-Policy", "same-origin");
  r.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (status === 429) r.headers.set("Retry-After", "60");
  return r;
}
const assets = {
  fetch(req) {
    const file = files[new URL(req.url).pathname];
    return file
      ? new Response(req.method === "HEAD" ? null : file[1], {
          headers: { "Content-Type": file[0] },
        })
      : blocked(404);
  },
};
async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const app = path === "/app" || path.startsWith("/app/");
  const file = path.startsWith("/app/assets/");
  if (!app && !["/login", "/auth/logout", "/api/session"].includes(path))
    return blocked(404);
  if (url.origin !== env.SITE_ORIGIN || url.protocol !== "https:")
    return blocked();
  if (!env.OWNER || !/^[\w-]{43}$/.test(env.ACTIVATION_PUBLIC_KEY || ""))
    return blocked(503);
  const id = (request.headers.get("Cookie") || "")
    .split(/;\s*/)
    .find((k) => k.startsWith(cookie + "="))
    ?.slice(cookie.length + 1);
  const account = env.OWNER.getByName("owner");
  const token = /^[\w-]{43}$/.test(id || "") ? id : "";
  if (request.method === "POST") {
    if (
      request.headers.get("Origin") !== url.origin ||
      ![null, "same-origin"].includes(request.headers.get("Sec-Fetch-Site"))
    )
      return blocked();
    if (path === "/auth/logout") {
      if (token) await account.signOut(token);
      return secure(
        new Response(null, {
          status: 204,
          headers: { "Set-Cookie": sessionCookie("") },
        }),
      );
    }
    if (
      path !== "/login" ||
      url.search ||
      request.headers.get("Content-Type")?.split(";")[0] !==
        "application/x-www-form-urlencoded"
    )
      return blocked();
    const size = Number(request.headers.get("Content-Length"));
    if (!size || size > 8192) return blocked(413);
    const fields = new URLSearchParams(await request.text());
    const result = await account.signIn(
      fields.get("passphrase") || "",
      fields.get("proof") || "",
      fields.get("repeat") || "",
    );
    if (result.error)
      return page((await account.stateFor("")).enrolled, result.error);
    return redirect("/app", result.token);
  }
  if (!["GET", "HEAD"].includes(request.method)) return blocked();
  if (path === "/login" && !token)
    return page(await account.enrollmentStatus());
  if (!token) return app && !file ? redirect("/login") : blocked(401);
  const state = await account.stateFor(token);
  if (path === "/login")
    return state.expires ? redirect("/app") : page(state.enrolled);
  if (!state.expires) return app && !file ? redirect("/login") : blocked(401);
  if (file) url.pathname = path.slice(4);
  return servePrivate(
    new Request(url, { method: request.method }),
    assets,
    state.expires,
    "owner",
  );
}
export default {
  async fetch(request, env) {
    try {
      return await route(request, env);
    } catch {
      return unavailable();
    }
  },
};
