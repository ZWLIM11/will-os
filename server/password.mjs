import { pbkdf2 } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";

// Keep the old verifier format exactly, including the UTF-8 text of the hex salt.
// Workerd development and hosted Workers can enforce different native KDF limits.
export function derive(phrase, salt) {
  const bytes = pbkdf2(sha256, phrase, salt, { c: 600_000, dkLen: 32 });
  try {
    return bytesToHex(bytes);
  } finally {
    bytes.fill(0);
  }
}

// Check the full production work factor before inviting an owner to enroll.
// This public fixture never participates in authentication or creates a session.
export function verifyPasswordRuntime() {
  if (
    derive("WILL OS test vector", "test salt") !==
    "612faab84cc4a1b0c4787020d34e7a07b0960b919284b8e0caa31c7e60f148ea"
  )
    throw Error("Password verification service unavailable");
}
