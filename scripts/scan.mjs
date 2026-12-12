import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const files = execFileSync(
  "git",
  ["ls-files", "-co", "--exclude-standard", "-z"],
  { encoding: "utf8" },
)
  .split("\0")
  .filter(Boolean);
for (const path of files) {
  const body = readFileSync(path, "utf8");
  if (
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|(?:ghp_|github_pat_|sk-proj-|AKIA)[\w-]{16,}|(?:api[_-]?key|password|secret)\s*[:=]\s*["'][^"']{12,}["']/i.test(
      body,
    ) ||
    (path.startsWith("src/") &&
      /dangerouslySetInnerHTML|\.innerHTML\s*=|\beval\(/.test(body))
  )
    throw Error("Review " + path);
}
if (
  readFileSync("WILL_OS_MASTER_PLAN.md", "utf8") !==
  readFileSync("docs/MASTER_PLAN.md", "utf8")
)
  throw Error("Plan drift");
console.log(
  "Secret patterns and unsafe sinks checked in",
  files.length,
  "files",
);
