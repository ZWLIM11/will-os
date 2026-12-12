import { readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const out = "dist/production/";
const files = [
  "/app",
  "/icon.svg",
  "/manifest.webmanifest",
  ...readdirSync(out + "assets").map((f) => "/assets/" + f),
];
const version = createHash("sha256")
  .update(JSON.stringify(files))
  .digest("hex")
  .slice(0, 16);
writeFileSync(
  out + "icon.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="88" fill="#101216"/><path fill="none" stroke="#efeee9" stroke-width="28" d="M70 105L163 400L250 171L334 400L430 105"/><circle cx="425" cy="395" r="18" fill="#efeee9"/></svg>',
);
writeFileSync(
  out + "manifest.webmanifest",
  JSON.stringify({
    name: "WILL OS · Local demo",
    short_name: "WILL OS",
    display: "standalone",
    start_url: "/app",
    scope: "/app",
    theme_color: "#0a0b0d",
    background_color: "#0a0b0d",
    icons: [{ src: "/icon.svg", type: "image/svg+xml", sizes: "any" }],
  }),
);
writeFileSync(
  out + "sw.js",
  `
const files=${JSON.stringify(files)},version="will-demo-${version}"
if(location.hostname!=="127.0.0.1")throw Error("Loopback only")
self.addEventListener("install",e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(list=>Promise.all(list.filter(k=>k.startsWith("will-demo-")&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener("fetch",e=>{
const u=new URL(e.request.url)
if(e.request.method!=="GET"||u.origin!==location.origin||u.search)return
const key=e.request.mode==="navigate"&&/^\\/app(?:\\/[a-z-]+)*$/.test(u.pathname)?"/app":u.pathname
if(!files.includes(key))return
e.respondWith(fetch(e.request).catch(async()=>await (await caches.open(version)).match(key)||Response.error()))
})`,
);
