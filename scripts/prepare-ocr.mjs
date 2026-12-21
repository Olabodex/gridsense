import { mkdir, copyFile, writeFile, stat } from "node:fs/promises";
const assets = [
  ["node_modules/tesseract.js/dist/worker.min.js", "worker.min.js"],
  [
    "node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
    "lang/eng.traineddata.gz",
  ],
  ...[
    "tesseract-core-lstm.wasm.js",
    "tesseract-core-simd-lstm.wasm.js",
    "tesseract-core-relaxedsimd-lstm.wasm.js",
  ].map((f) => ["node_modules/tesseract.js-core/" + f, "core/" + f]),
];
let bytes = 0;
for (const [source, target] of assets) {
  const dest = "public/ocr/" + target;
  await mkdir(dest.slice(0, dest.lastIndexOf("/")), { recursive: true });
  await copyFile(source, dest);
  bytes += (await stat(source)).size;
}
for (const [source, target] of [
  ["node_modules/tesseract.js/LICENSE.md", "TESSERACT-LICENSE"],
  ["node_modules/tesseract.js-core/LICENSE", "CORE-LICENSE"],
  [
    "node_modules/tesseract.js/dist/worker.min.js.LICENSE.txt",
    "worker.min.js.LICENSE.txt",
  ],
]) {
  await copyFile(source, "public/ocr/" + target);
}
await writeFile(
  "public/ocr/pack.json",
  JSON.stringify({
    version: 1,
    engine: "tesseract.js 7.0.0",
    bytes,
    files: assets.map(([, f]) => "/ocr/" + f),
  }),
);
console.log(
  `Prepared optional local OCR pack: ${(bytes / 1024 / 1024).toFixed(1)} MiB (excluded from initial offline shell).`,
);

await writeFile(
  "public/ocr/NOTICE.txt",
  "Local OCR components: tesseract.js 7.0.0 and tesseract.js-core (Apache-2.0); @tesseract.js-data/eng 1.0.0 (npm metadata: MIT). Sources: https://github.com/naptha/tesseract.js and https://github.com/naptha/tessdata. No production meter accuracy claim.",
);
