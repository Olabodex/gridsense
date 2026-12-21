import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
export function contentSecurityPolicy(htmlDocuments) {
  const hashes = new Set();
  for (const html of htmlDocuments)
    for (const match of html.matchAll(
      /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
    )) {
      if (!/\bsrc\s*=/i.test(match[1]) && match[2].trim())
        hashes.add(
          `'sha256-${createHash("sha256").update(match[2]).digest("base64")}'`,
        );
    }
  return `default-src 'self'; script-src 'self' ${[...hashes].join(" ")} 'wasm-unsafe-eval'; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests`;
}
export function headerFile(csp) {
  return `/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Cross-Origin-Resource-Policy: same-origin\n  Content-Security-Policy: ${csp}\n/sw.js\n  Cache-Control: no-cache\n/*.html\n  Cache-Control: no-cache\n`;
}
export async function responseHeaders(root, pathname) {
  const text = await readFile(`${root}/_headers`, "utf8");
  const result = {};
  let active = false;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      const pattern = line.trim();
      active =
        pattern === "/*" ||
        pattern === pathname ||
        (pattern === "/*.html" && pathname.endsWith(".html"));
      continue;
    }
    if (active) {
      const i = line.indexOf(":");
      if (i > 0) result[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  return result;
}
