import { contentSecurityPolicy, headerFile } from "./headers.mjs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const walk = async (dir) => {
  const entries = await readdir(dir, { withFileTypes: true });
  const all = await Promise.all(
    entries.map((e) =>
      e.isDirectory() ? walk(`${dir}/${e.name}`) : `${dir}/${e.name}`,
    ),
  );
  return all.flat();
};
const all = (await walk("out")).filter(
  (p) =>
    !p.endsWith(".map") && !p.endsWith("/sw.js") && !p.startsWith("out/ocr/"),
);
const version = createHash("sha256")
  .update(
    (await Promise.all(all.map((p) => readFile(p))))
      .map((b) => createHash("sha256").update(b).digest("hex"))
      .join(""),
  )
  .digest("hex")
  .slice(0, 12);
const assets = all.map((p) => "/" + p.slice(4));
assets.push("/");
await writeFile(
  "out/sw.js",
  `const CACHE='gridsense-shell-${version}';
const ASSETS=${JSON.stringify(assets)};
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).catch(async error=>{await caches.delete(CACHE);throw error;}));});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const old=(await caches.keys()).filter(key=>key.startsWith('gridsense-shell-')&&key!==CACHE);await Promise.all(old.slice(0,-1).map(key=>caches.delete(key)));await self.clients.claim();for(const client of await self.clients.matchAll())client.postMessage('OFFLINE_READY');})());});
// No skipWaiting: a new shell waits until old tabs close; avoids disrupting edits.
// Keep only the current and previous complete shell to bound storage usage.
self.addEventListener('message',event=>{if(event.data==='CHECK_READY')event.source?.postMessage('OFFLINE_READY');});
self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;event.respondWith((async()=>{const cache=await caches.open(CACHE);const hit=await cache.match(event.request,{ignoreSearch:true})||await caches.match(event.request,{cacheName:"gridsense-ocr-v1",ignoreSearch:true});if(hit)return hit;try{return await fetch(event.request);}catch(error){if(event.request.mode==='navigate')return await cache.match('/');throw error;}})());});
`,
);
const html = await Promise.all(
  all.filter((p) => p.endsWith(".html")).map((p) => readFile(p, "utf8")),
);
await writeFile("out/_headers", headerFile(contentSecurityPolicy(html)));
console.log(`Offline shell generated: ${assets.length} assets; ${version}`);
