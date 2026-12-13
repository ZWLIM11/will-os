import type { Values } from "../database/store";
export const sources = [
  "WILL_OS_MASTER_PLAN.md",
  "WILL_OS_V2_ENHANCEMENT_PLAN.md",
  "AGENTS.md",
  "PROGRESS.md",
  "CHANGELOG.md",
];
export const statuses = [
  "Draft",
  "Ready",
  "Running",
  "Awaiting approval",
  "Succeeded",
  "Failed",
  "Interrupted",
  "Blocked",
  "Cancelled",
];
export const starters = [
  [
    "Master implementation",
    "Read the approved plan for {project} on {branch}. Check existing progress and tests. Implement {request} in dependency order, preserving working features and private data. Record evidence and blockers.",
  ],
  [
    "Session recovery",
    "Read WILL_OS_MASTER_PLAN.md, WILL_OS_V2_ENHANCEMENT_PLAN.md, AGENTS.md, PROGRESS.md, CHANGELOG.md and relevant docs. Audit Git state, source and test results against the recorded progress. Resume the exact next unfinished task; preserve completed work and unrelated changes. Continue feasible phases sequentially, update PROGRESS.md at every meaningful checkpoint, validate each feature, and document blockers. Do not bypass security, purchase services, expose credentials or deploy to production without approval.",
  ],
  [
    "Feature request",
    "Add {request} to {project} on {branch}. Agree on acceptance tests, implement the smallest complete workflow, verify persistence and report regressions.",
  ],
  [
    "Bug investigation",
    "Reproduce {request} in {project} with synthetic data. Find the cause, add a failing test, fix and verify the regression.",
  ],
  [
    "UI improvement",
    "Improve {request} in {project}. Check keyboard, screen reader names, mobile widths, dark/light contrast and reduced motion.",
  ],
  [
    "Review",
    "Review {request} on {branch} in {project}. Report correctness and regression issues with file references. Do not modify files.",
  ],
  [
    "Security audit",
    "Review the access controls and privacy boundaries for {request} in {project}. Use only synthetic fixtures and offline tests. Recommend defensive changes.",
  ],
  [
    "Test plan",
    "Add deterministic tests for {request} on {branch}. Cover normal use, validation, permission denial and interrupted work. Record commands and results.",
  ],
];
export function expand(template: string, fields: Values) {
  return template.replace(
    /\{(project|branch|request)\}/g,
    (_, k) => fields[k] || "[" + k + "]",
  );
}
export function redact(text: string) {
  return text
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
export function safeUrl(value: string, github = false) {
  try {
    const u = new URL(value);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.search &&
      !u.port &&
      (!github ||
        (u.hostname === "github.com" &&
          /^\/[\w.-]+\/[\w.-]+(?:\/.*)?$/.test(u.pathname)))
    );
  } catch {
    return false;
  }
}
export function validProject(v: Values) {
  if (
    (v.repo && !safeUrl(v.repo, true)) ||
    (v.deployment && !safeUrl(v.deployment)) ||
    (v.link && !safeUrl(v.link, true))
  )
    return false;
  if (
    v.branch &&
    (!/^[\w][\w./-]{0,119}$/.test(v.branch) || v.branch.includes(".."))
  )
    return false;
  return Object.values(v).every((s) => s.length <= 96000 && s === redact(s));
}
