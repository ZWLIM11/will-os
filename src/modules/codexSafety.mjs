export function redact(text) {
  return text
    .replace(/will_pair_[\w-]{8,}/gi, "[pairing code removed]")
    .replace(
      /-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?(?:-----END [^-]*PRIVATE KEY-----|$)/g,
      "[private key removed]",
    )
    .replace(
      /(?:authorization|cookie|token|password|secret|api[_-]?key)\s*[:=].*/gi,
      "[sensitive line removed]",
    )
    .replace(
      /(?:Bearer\s+\S+|(?:gh[pousr]_|github_pat_|sk-|AKIA)[\w-]{12,})/gi,
      "[credential removed]",
    )
    .replace(
      /(?:[A-Za-z]:[\\/]+Users[\\/]+|\/(?:Users|home)\/)[^\\/\n]+/gi,
      "[home]",
    )
    .slice(0, 96000);
}
