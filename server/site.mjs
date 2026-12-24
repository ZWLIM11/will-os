import { DurableObject } from "cloudflare:workers";
import { Buffer } from "node:buffer";
import {
  createPublicKey,
  randomBytes,
  timingSafeEqual,
  verify,
} from "node:crypto";
import { files, login } from "../dist/connected/files.mjs";
import { secure, blocked, servePrivate } from "./private.mjs";
import { derive, verifyPasswordRuntime } from "./password.mjs";
export { PhotoLibrary } from "./gallery.mjs";
import { gallery } from "./gallery.mjs";
export { WorkspaceSync } from "./sync.mjs";
import { sync } from "./sync.mjs";
import { PcGrants } from "./pc-grants.mjs";

import {
  Sessions,
  sessionCookie,
  sessionReply,
  cookieName as cookie,
} from "./sessions.mjs";
const matches = (a, b) =>
  timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));

// A single owner's login attempts, cookie revocation and enrollment are serialized.
// Never store the password, activation proof, raw session token or workspace data.
export class OwnerAccount extends DurableObject {
  grants = new PcGrants();
  issuePc(token, purpose, binding) {
    return this.grants.issue(this.sessions(), token, purpose, binding);
  }
  redeemPc(ticket, purpose, binding) {
    return this.grants.redeem(this.sessions(), ticket, purpose, binding);
  }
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
  sessions() {
    const store = this.ctx.storage.kv;
    return new Sessions(store.get("devices"), (records) =>
      store.put("devices", records),
    );
  }
  galleryAccess(token) {
    const session = this.sessions().find(token);
    return session ? { fresh: Date.now() - session.verified < 300000 } : null;
  }
  stateFor(id) {
    return {
      enrolled: !!this.ctx.storage.kv.get("credential"),
      ...this.sessions().info(id),
    };
  }
  signOut(id) {
    this.sessions().logout(id);
  }
  activity(id) {
    return this.sessions().activity(id);
  }
  authenticate(id, path, fields) {
    const {
      passphrase: phrase = "",
      proof = "",
      repeat = "",
      remember,
      label,
      next = "",
      target = "",
    } = fields;
    const store = this.ctx.storage.kv,
      now = Date.now();
    const book = this.sessions();
    if (path !== "/login" && !book.find(id)) return { error: 401 };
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
      const [issued, signature] = proof.split(".");
      if (
        !/^\d{13}\.[A-Za-z0-9_-]{86}$/.test(proof) ||
        Number(issued) > now ||
        now - Number(issued) >= 15 * 60000 ||
        !verify(
          null,
          Buffer.from("WILL OS / owner activation / v2 / " + issued),
          activationKey(this.env.ACTIVATION_PUBLIC_KEY),
          Buffer.from(signature, "base64url"),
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
    store.delete("attempts");
    if (path === "/login") return book.login(id, remember === "on", label);
    if (path === "/auth/password") {
      if (
        next === phrase ||
        next.length < 15 ||
        next.length > 256 ||
        !next.trim()
      )
        return { error: 400 };
      const salt = randomBytes(24).toString("hex"),
        check = derive(next, salt);
      const result = book.confirm(id, "others");
      if (!result.error) store.put("credential", { salt, check });
      return result;
    }
    if (path === "/auth/revoke" && !target) return { error: 400 };
    return book.confirm(id, path === "/auth/revoke" ? target : "");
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

function redirect(path, token, seconds) {
  const headers = new Headers({ Location: path });
  if (token) headers.set("Set-Cookie", sessionCookie(token, seconds));
  return secure(new Response(null, { status: 303, headers }));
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
    .replace(
      "</form>",
      '</form><a class="install" href="/install">Add WILL OS to iPhone</a>',
    )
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
        : '<label>One-time setup code<input name="proof" type="password" autofocus required autocomplete="off" minlength="100" maxlength="100" spellcheck="false" /></label>',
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
  if (
    !app &&
    !path.startsWith("/api/gallery/") &&
    ![
      "/login",
      "/auth/logout",
      "/auth/activity",
      "/auth/confirm",
      "/auth/revoke",
      "/auth/password",
      "/auth/pc",
      "/auth/pc-claim",
      "/api/session",
      "/api/workspace-sync",
    ].includes(path)
  )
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
  if (path === "/api/workspace-sync") return sync(request, env, account, token);
  if (path.startsWith("/api/gallery/"))
    return gallery(request, env, account, token);
  if (path === "/auth/pc" || path === "/auth/pc-claim") {
    const claim = path === "/auth/pc-claim";
    const size = Number(request.headers.get("Content-Length"));
    if (
      request.method !== "POST" ||
      url.search ||
      !size ||
      size > 512 ||
      request.headers.get("Content-Type")?.split(";")[0] !==
        "application/x-www-form-urlencoded"
    )
      return blocked();
    if (claim) {
      if (
        request.headers.has("Origin") ||
        request.headers.has("Cookie") ||
        request.headers.get("X-Will-Intent") !== "claim"
      )
        return blocked();
    } else {
      if (
        request.headers.get("Origin") !== url.origin ||
        ![null, "same-origin"].includes(request.headers.get("Sec-Fetch-Site"))
      )
        return blocked();
      if (!token) return blocked(401);
    }
    const fields = new URLSearchParams(await request.text());
    const purpose = fields.get("purpose"),
      binding = fields.get("binding"),
      ticket = fields.get("ticket");
    if (
      !/^[a-f0-9]{64}$/.test(binding || "") ||
      (claim && !/^[\w-]{43}$/.test(ticket || ""))
    )
      return blocked(400);
    const result = claim
      ? await account.redeemPc(ticket, purpose, binding)
      : await account.issuePc(token, purpose, binding);
    return result.error ? blocked(result.error) : secure(Response.json(result));
  }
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
      ![
        "/login",
        "/auth/activity",
        "/auth/confirm",
        "/auth/revoke",
        "/auth/password",
      ].includes(path) ||
      url.search ||
      request.headers.get("Content-Type")?.split(";")[0] !==
        "application/x-www-form-urlencoded"
    )
      return blocked();
    const size = Number(request.headers.get("Content-Length"));
    if (!size || size > 8192) return blocked(413);
    const fields = new URLSearchParams(await request.text());
    if (path === "/auth/activity")
      return sessionReply(await account.activity(token));
    const result = await account.authenticate(
      token,
      path,
      Object.fromEntries(fields),
    );
    if (path !== "/login") return sessionReply(result);
    if (result.error)
      return page((await account.stateFor("")).enrolled, result.error);
    return redirect("/app", result.token, result.seconds);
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
    state,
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
