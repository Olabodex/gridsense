"use client";
import { useEffect, useRef, useState } from "react";
import { imageDimensions, numericCandidate } from "@/lib/ocr";
type Pack = { bytes: number; files: string[] };
const CACHE = "gridsense-ocr-v1";
export function MeterScan({
  onCandidate,
}: {
  onCandidate: (value: string) => void;
}) {
  const [status, setStatus] = useState(
    "Optional experiment. No real-meter OCR accuracy has been established.",
  );
  const [pack, setPack] = useState<Pack | null>(null);
  const [ready, setReady] = useState(false);
  const [working, setWorking] = useState(false);
  const [image, setImage] = useState("");
  const [crop, setCrop] = useState({
    left: 0,
    top: 0,
    width: 100,
    height: 100,
  });
  const [candidate, setCandidate] = useState<string | null>(null);
  const bitmap = useRef<ImageBitmap | null>(null);
  const worker = useRef<Worker | null>(null);
  const abort = useRef<AbortController | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = () => {
    worker.current?.terminate();
    worker.current = null;
    abort.current?.abort();
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setWorking(false);
  };
  useEffect(
    () => () => {
      worker.current?.terminate();
      abort.current?.abort();
      bitmap.current?.close();
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  useEffect(
    () => () => {
      if (image) URL.revokeObjectURL(image);
    },
    [image],
  );
  useEffect(() => {
    if ("caches" in window)
      void caches
        .open(CACHE)
        .then(async (cache) => {
          const response = await cache.match("/ocr/pack.json");
          if (!response) return;
          const manifest: Pack = await response.json();
          if (
            (
              await Promise.all(manifest.files.map((file) => cache.match(file)))
            ).every(Boolean)
          ) {
            setPack(manifest);
            setReady(true);
            setStatus("Previously downloaded OCR pack is available locally.");
          }
        })
        .catch(() => {});
  }, []);
  async function downloadPack() {
    if (!("caches" in window)) {
      setStatus(
        "Offline OCR storage is unavailable in this browser. Use manual entry.",
      );
      return;
    }
    setWorking(true);
    abort.current = new AbortController();
    timer.current = setTimeout(() => {
      stop();
      setStatus(
        "OCR download timed out. No reading was saved. Retry online or enter manually.",
      );
    }, 60000);
    try {
      const manifest: Pack = await fetch("/ocr/pack.json", {
        signal: abort.current.signal,
      }).then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      });
      setPack(manifest);
      // Showing an exact pack size is a first step; a second explicit click starts the large transfer.
      if (!pack) {
        setStatus(
          `The optional engine pack is ${(manifest.bytes / 1024 / 1024).toFixed(1)} MiB. Downloading uses your internet data; photos stay on this device.`,
        );
        return;
      }
      const cache = await caches.open(CACHE);
      for (const file of manifest.files) {
        if (!(await cache.match(file))) {
          const response = await fetch(file, { signal: abort.current.signal });
          if (!response.ok) throw Error();
          await cache.put(file, response);
        }
      }
      await cache.put(
        "/ocr/pack.json",
        new Response(JSON.stringify(manifest), {
          headers: { "Content-Type": "application/json" },
        }),
      );
      setReady(true);
      setStatus(
        "OCR pack cached locally. You can now select a cropped meter photo, including offline.",
      );
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        setStatus(
          "Could not cache the OCR pack. Check storage/network or enter manually.",
        );
    } finally {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      setWorking(false);
    }
  }
  async function select(file: File) {
    try {
      if (file.size > 10 * 1024 * 1024)
        throw Error("Photo must be smaller than 10 MiB.");
      const bytes = new Uint8Array(await file.arrayBuffer());
      const dimensions = imageDimensions(bytes);
      if (
        !dimensions ||
        dimensions.width < 1 ||
        dimensions.height < 1 ||
        dimensions.width * dimensions.height > 16000000
      )
        throw Error(
          "Use a JPEG/PNG image up to 16 megapixels. HEIC and other formats need conversion on your device.",
        );
      const b = await createImageBitmap(file);
      if (b.width * b.height > 16000000) {
        b.close();
        throw Error(
          "Decoded image exceeds 16 megapixels. Choose a smaller photo.",
        );
      }
      bitmap.current?.close();
      bitmap.current = b;
      setImage(URL.createObjectURL(file));
      setCrop({ left: 0, top: 0, width: 100, height: 100 });
      setCandidate(null);
      setStatus(
        "Crop tightly around the kWh digits and decimal point. Exclude labels and other numbers.",
      );
    } catch (e) {
      setStatus((e as Error).message);
    }
  }
  async function recognize() {
    const b = bitmap.current;
    if (!b) return;
    setWorking(true);
    setCandidate(null);
    const canvas = document.createElement("canvas");
    const sx = (b.width * crop.left) / 100,
      sy = (b.height * crop.top) / 100,
      sw = (b.width * Math.min(crop.width, 100 - crop.left)) / 100,
      sh = (b.height * Math.min(crop.height, 100 - crop.top)) / 100;
    const scale = Math.min(1, 1600 / Math.max(sw, sh));
    canvas.width = Math.max(1, Math.round(sw * scale));
    canvas.height = Math.max(1, Math.round(sh * scale));
    canvas
      .getContext("2d")!
      .drawImage(b, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) =>
      canvas.toBlob(r, "image/png"),
    );
    if (!blob) {
      stop();
      setStatus("Unable to prepare the image. Enter the reading manually.");
      return;
    }
    const task = new Worker(new URL("../lib/ocr-worker.ts", import.meta.url));
    worker.current = task;
    timer.current = setTimeout(() => {
      stop();
      setStatus(
        "OCR stopped after 45 seconds. No reading was saved. Try a tighter crop or enter manually.",
      );
    }, 45000);
    task.onerror = () => {
      stop();
      setStatus(
        "OCR worker failed. No reading was saved. Manual entry is available.",
      );
    };
    task.onmessage = (e: MessageEvent) => {
      if (e.data.type === "progress")
        setStatus(
          `${e.data.status} · ${Math.round((e.data.progress ?? 0) * 100)}%`,
        );
      else if (e.data.type === "result") {
        const value = numericCandidate(e.data.text);
        setCandidate(value);
        setStatus(
          value
            ? "Candidate only: compare every digit and decimal with the meter before using it."
            : "No unambiguous numeric candidate. Try a tighter crop or type the value manually.",
        );
        stop();
      } else if (e.data.type === "error") {
        stop();
        setStatus(e.data.message);
      }
    };
    task.postMessage({ image: blob });
  }
  return (
    <details className="scan-panel">
      <summary>Try a meter photo · experimental local OCR</summary>
      <p className="form-help">
        No upload or paid API. The optional model download is separate from the
        core app; manual entry stays available.
      </p>
      <button
        className="button secondary"
        type="button"
        disabled={working}
        onClick={() => void downloadPack()}
      >
        {ready
          ? "Verify cached OCR pack"
          : pack
            ? `Download OCR pack (${(pack.bytes / 1024 / 1024).toFixed(1)} MiB)`
            : "Check optional OCR download size"}
      </button>
      {ready && (
        <label>
          Meter photo (JPEG/PNG, optional)
          <input
            type="file"
            accept="image/jpeg,image/png"
            capture="environment"
            disabled={working}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void select(f);
            }}
          />
        </label>
      )}
      {image && (
        <>
          <div className="crop-preview">
            <img src={image} alt="Your local meter photo with crop selection" />
            <div
              style={{
                left: crop.left + "%",
                top: crop.top + "%",
                width: Math.min(crop.width, 100 - crop.left) + "%",
                height: Math.min(crop.height, 100 - crop.top) + "%",
              }}
            />
          </div>
          <div className="form-columns">
            {(["left", "top", "width", "height"] as const).map((key) => (
              <label key={key}>
                Crop {key} (%)
                <input
                  type="number"
                  min={key === "width" || key === "height" ? 1 : 0}
                  max={key === "left" || key === "top" ? 99 : 100}
                  value={crop[key]}
                  disabled={working}
                  onChange={(e) =>
                    setCrop({
                      ...crop,
                      [key]: Math.max(
                        key === "width" || key === "height" ? 1 : 0,
                        Math.min(
                          key === "left" || key === "top" ? 99 : 100,
                          Number(e.target.value),
                        ),
                      ),
                    })
                  }
                />
              </label>
            ))}
          </div>
          <button
            type="button"
            className="button secondary"
            disabled={working}
            onClick={() => void recognize()}
          >
            Read cropped digits
          </button>
        </>
      )}
      {working && (
        <button
          type="button"
          className="button secondary"
          onClick={() => {
            stop();
            setStatus("Cancelled. No reading was saved.");
          }}
        >
          Cancel OCR
        </button>
      )}
      <p role="status" className="form-help">
        {status}
      </p>
      {candidate !== null && (
        <button
          type="button"
          className="button primary"
          onClick={() => onCandidate(candidate)}
        >
          Review candidate {candidate} kWh in form
        </button>
      )}
    </details>
  );
}
