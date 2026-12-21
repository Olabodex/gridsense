import { cp, mkdir } from "node:fs/promises";
await mkdir(".test-export", { recursive: true });
await cp("out", ".test-export", { recursive: true });
console.log(
  "Isolated browser-test export prepared. Browser tests use disposable profiles on port 4173.",
);
