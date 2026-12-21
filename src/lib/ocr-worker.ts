/// <reference lib="webworker" />
import { createWorker, PSM } from "tesseract.js";
const ctx = self as unknown as DedicatedWorkerGlobalScope;
ctx.onmessage = async (event: MessageEvent<{ image: Blob }>) => {
  let engine: Awaited<ReturnType<typeof createWorker>> | undefined;
  try {
    const base = ctx.location.origin;
    engine = await createWorker("eng", 1, {
      workerPath: base + "/ocr/worker.min.js",
      corePath: base + "/ocr/core",
      langPath: base + "/ocr/lang",
      workerBlobURL: false,
      gzip: true,
      cacheMethod: "none",
      logger: (m) =>
        ctx.postMessage({
          type: "progress",
          status: m.status,
          progress: m.progress,
        }),
    });
    await engine.setParameters({
      tessedit_char_whitelist: "0123456789.",
      tessedit_pageseg_mode: PSM.SINGLE_LINE,
    });
    const result = await engine.recognize(event.data.image);
    ctx.postMessage({ type: "result", text: result.data.text });
  } catch {
    ctx.postMessage({
      type: "error",
      message:
        "The local OCR engine could not read this crop. Manual entry is always available.",
    });
  } finally {
    await engine?.terminate();
  }
};
