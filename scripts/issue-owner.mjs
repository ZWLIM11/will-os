// One-time provisioning. Only the public verification key belongs in the deployment.
import { generateKeyPairSync, sign } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
if (process.platform !== "win32")
  throw Error("Use the owner's Windows profile.");
const out = resolve(".will-local/activation.dpapi");
if (existsSync(out))
  throw Error("A local activation already exists. No changes made.");
mkdirSync(".will-local", { recursive: true, mode: 0o700 });
const { privateKey, publicKey } = generateKeyPairSync("ed25519");
const publicPart = publicKey.export({ format: "jwk" }).x;
const issued = Date.now().toString();
const proof =
  issued +
  "." +
  sign(
    null,
    Buffer.from("WILL OS / owner activation / v2 / " + issued),
    privateKey,
  ).toString("base64url");
const sealed = execFileSync(
  "powershell.exe",
  [
    "-NoProfile",
    "-NonInteractive",
    "-Command",
    "$env:PSModulePath=$PSHOME+'/Modules'; $ErrorActionPreference='Stop'; $raw=[Console]::In.ReadToEnd(); $secure=ConvertTo-SecureString -String $raw -AsPlainText -Force; $blob=ConvertFrom-SecureString $secure; $copy=ConvertTo-SecureString $blob; if ([System.Net.NetworkCredential]::new('', $copy).Password -cne $raw) {throw 'Profile mismatch'}; [Console]::Write($blob)",
  ],
  {
    input: proof,
    encoding: "utf8",
    windowsHide: true,
    stdio: ["pipe", "pipe", "ignore"],
  },
).trim();
if (!/^[0-9a-f]{200,}$/i.test(sealed))
  throw Error("Windows credential protection failed");
writeFileSync(out, sealed, { flag: "wx", mode: 0o600 });
writeFileSync(".will-local/enrollment-public.txt", publicPart, { flag: "wx" });
console.log(
  "Windows protected the one-time activation. No signing key was retained.",
);
