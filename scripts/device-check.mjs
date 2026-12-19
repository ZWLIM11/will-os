import { build } from "vite";
import { writeFile, mkdir } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
export async function deviceCheck(path) {
  const result = await build({
    configFile: false,
    envFile: false,
    publicDir: false,
    logLevel: "silent",
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    build: {
      write: false,
      lib: {
        entry: "tests/deviceCheck.ts",
        formats: ["iife"],
        name: "willDeviceCheck",
      },
    },
  });
  const { code } = (Array.isArray(result) ? result[0] : result).output[0];
  if (!code || /<\/script/i.test(code))
    throw Error("Unexpected rehearsal bundle");
  const html = `<!doctype html><html lang="en" data-benchmark="true"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'"><title>WILL OS · Recovery rehearsal</title>
 <style>body{background:#f4f1e9;color:#282621;font:1rem/1.6 system-ui,sans-serif;margin:8vh auto;padding:0 6%;max-width:36rem}small{letter-spacing:.2em}h1{font:normal clamp(2rem,8vw,3.6rem)/1.1 Georgia}button{font:inherit;background:#292924;color:#faf9f7;padding:.8rem 1.25rem;border-radius:.6rem;border:0}output{display:block;margin:2rem 0;white-space:pre-line}button:disabled{opacity:.65}</style></head>
 <body><main><small>WILL. / V3.2</small><h1>Recovery rehearsal</h1><p>Open this file in a disposable browser profile. Keep it in the foreground. This offline check creates 1,000 test notes, a 2 MiB attachment, preferences and an optional draft. It uses a separate temporary database. It never opens your workspace.</p>
 <button>Run offline check</button><output role="status">Allow a few seconds. Reload the file to repeat.</output><noscript>This viewer cannot run the check. Use a browser that supports local scripts.</noscript></main>
 <script>if(location.protocol==="file:"&&window.isSecureContext&&window.crypto?.subtle&&window.indexedDB&&window.BroadcastChannel){${code}}else{document.querySelector("output").textContent="Open locally in a browser with Web Crypto and IndexedDB enabled.";document.querySelector("button").disabled=true}</script></body></html>`;
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, html);
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await deviceCheck("test-results/WILL_OS_V32_DEVICE_CHECK.html");
}
