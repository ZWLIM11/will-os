import { practiceBrowser } from "./practice-browser.mjs";
import { worksheet, reportScript } from "./trial-report.mjs";
import { build } from "vite";
import { writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export async function lossCheck(path, withReport = false) {
  const out = await build({
    configFile: false,
    envFile: false,
    publicDir: false,
    logLevel: "silent",
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    build: {
      write: false,
      lib: {
        entry: "tests/lossCheck.ts",
        formats: ["iife"],
        name: "lossCheck",
      },
    },
  });
  const { code } = (Array.isArray(out) ? out[0] : out).output[0];
  if (!code || /<\/script/i.test(code)) throw Error("Unexpected fixture");
  await mkdir(dirname(path), { recursive: true });
  await writeFile(
    path,
    `<!doctype html><html lang="en" data-benchmark="true"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'">
<title>WILL OS · Offline recovery practice</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#101112;color:#f7f4ec;font:1rem/1.55 system-ui;overflow-wrap:anywhere}
main{max-width:52rem;margin:auto;padding:clamp(16px,4vw,48px)}small{letter-spacing:.12em;color:#d5c9ad}
h1,h2{letter-spacing:-.035em;line-height:1.2}h1{font-size:clamp(1.8rem,5vw,3rem)}
section,output{display:block;padding:1.1rem;border-radius:16px;background:#1e2023;margin:1rem 0}output{border:1px solid #938b78;white-space:pre-wrap}
button,input,a{font:inherit;min-height:44px;max-width:100%;display:block;margin:.6rem 0;padding:.65rem;border:1px solid #73777b;border-radius:9px;color:inherit}
input{width:100%}button{color:#181919;background:#f4f1e9;cursor:pointer}button:disabled{opacity:.65}a{color:#e1d0ae}h2{margin:0}
:focus-visible{outline:3px solid #96ceff;outline-offset:3px}
${withReport ? "#worksheet input,#worksheet select{color-scheme:dark;display:block;width:100%;min-height:44px;margin:.35rem 0 1rem;padding:.5rem;color:inherit;background:#101112;border:1px solid #938b78;border-radius:9px;font:inherit}" : ""}
</style><main>
<small>W I L L .　 /　 ${withReport ? "3.6" : "3.4"}　 /　 OFFLINE</small>
<h1>Practice losing a laptop</h1>
<p>Use a disposable browser profile and synthetic files only. Never select personal backups, passwords or real recovery codes. Signing in cannot recreate a missing backup.</p>
<p>If Check this browser does nothing, record “Viewer blocked”. Do not upload this kit.</p>
<button id="check" disabled>Check this browser</button>
<output tabindex="-1" role="status" aria-live="polite">Browser untested. Recovery untested. No files will be uploaded.</output>
<section><h2>1　Prepare on the laptop</h2>
<p>Generate 1,000 notes, a linked journal, an attachment, preferences and a draft. Keep the encrypted copy and the practice proof separately accessible.</p>
<button id="prepare" disabled>Create practice files</button>
<div hidden id="downloads"><a id="copy" download="synthetic-copy.willpractice">Save encrypted practice copy</a><a id="recovery" download="synthetic-proof.willproof">Save separate practice proof</a></div></section>
<section><h2>2　Recover without the laptop</h2>
<p>Close the source profile. Open this same HTML in a fresh profile on another device. Choose only the two files generated above. Keep this page in the foreground.</p>
<p id="picker-state" aria-live="polite">Picker untested. Choose both practice files yourself.</p><label>Encrypted practice copy<input id="package" type="file" accept=".willpractice" disabled></label>
<label>Separate practice proof<input id="paper" type="file" accept=".willproof" disabled></label>
<button id="restore" disabled>Run recovery check</button></section>
<p>Reload in a fresh disposable profile to repeat. A practice pass does not authorize migration or confirm recovery of personal files.</p>
${withReport ? worksheet : ""}
</main><script>
${withReport ? reportScript : ""}
(${practiceBrowser.toString()})(()=>{
${code}
});
</script></html>`,
  );
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await lossCheck(
    process.argv.includes("--v36")
      ? "test-results/WILL_OS_V36_RECOVERY.html"
      : process.argv.includes("--v34")
        ? "test-results/WILL_OS_V34_RECOVERY.html"
        : "test-results/WILL_OS_V33_RECOVERY.html",
    process.argv.includes("--v36"),
  );
