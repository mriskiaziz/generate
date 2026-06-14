"use client";

import { useEffect, useRef, useState } from "react";
import {
  Download,
  Eraser,
  ImagePlus,
  Loader2,
  PaintBucket,
  Pipette,
  Upload,
} from "lucide-react";
import ToolNav from "@/components/ToolNav";

const presets = [
  { id: "transparent", label: "Transparan", color: "transparent" },
  { id: "red", label: "Merah", color: "#ef233c" },
  { id: "blue", label: "Biru", color: "#2563eb" },
  { id: "white", label: "Putih", color: "#ffffff" },
  { id: "custom", label: "Custom", color: "#10b981" },
];

const maxCanvasSide = 2400;

export default function BackgroundTool() {
  const sourceCanvasRef = useRef(null);
  const resultCanvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const [fileName, setFileName] = useState("");
  const [sourceImage, setSourceImage] = useState(null);
  const [backgroundColor, setBackgroundColor] = useState("#ffffff");
  const [targetMode, setTargetMode] = useState("transparent");
  const [customColor, setCustomColor] = useState("#10b981");
  const [tolerance, setTolerance] = useState(46);
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState("Upload gambar untuk mulai.");

  useEffect(() => {
    if (!sourceImage) return;
    drawSource(sourceImage, sourceCanvasRef.current);
    const sampled = sampleCornerColor(sourceCanvasRef.current);
    setBackgroundColor(rgbToHex(sampled));
  }, [sourceImage]);

  useEffect(() => {
    if (!sourceImage) return;
    const timer = window.setTimeout(() => {
      processBackground();
    }, 80);

    return () => window.clearTimeout(timer);
  }, [sourceImage, backgroundColor, targetMode, customColor, tolerance]);

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setStatus("Membaca gambar...");

    const url = URL.createObjectURL(file);
    try {
      const image = await loadImage(url);
      setSourceImage(image);
      setStatus("Gambar siap diproses.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function processBackground() {
    const sourceCanvas = sourceCanvasRef.current;
    const resultCanvas = resultCanvasRef.current;
    if (!sourceCanvas || !resultCanvas) return;

    setIsProcessing(true);

    window.requestAnimationFrame(() => {
      const width = sourceCanvas.width;
      const height = sourceCanvas.height;
      const sourceContext = sourceCanvas.getContext("2d", {
        willReadFrequently: true,
      });
      const resultContext = resultCanvas.getContext("2d");
      const imageData = sourceContext.getImageData(0, 0, width, height);
      const data = imageData.data;
      const background = hexToRgb(backgroundColor);
      const replacement =
        targetMode === "transparent" ? null : hexToRgb(resolveTargetColor());
      const mask = buildEdgeMask(data, width, height, background, tolerance);

      for (let index = 0; index < mask.length; index += 1) {
        if (!mask[index]) continue;

        const pixel = index * 4;
        if (replacement) {
          data[pixel] = replacement.r;
          data[pixel + 1] = replacement.g;
          data[pixel + 2] = replacement.b;
          data[pixel + 3] = 255;
        } else {
          data[pixel + 3] = 0;
        }
      }

      resultCanvas.width = width;
      resultCanvas.height = height;
      resultContext.putImageData(imageData, 0, 0);
      setIsProcessing(false);
      setStatus("Background selesai diproses.");
    });
  }

  function downloadResult() {
    const canvas = resultCanvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    const suffix = targetMode === "transparent" ? "no-bg" : "new-bg";
    link.download = `${baseName(fileName)}-${suffix}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  function resolveTargetColor() {
    if (targetMode === "custom") return customColor;
    return presets.find((item) => item.id === targetMode)?.color || "#ffffff";
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 rounded-2xl bg-white p-5 shadow-sm md:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold text-rose-600">
                Image Tool
              </p>
              <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">
                Background Editor
              </h1>
              <p className="mt-2 max-w-2xl text-slate-600">
                Hapus background menjadi transparan atau ganti ke merah, biru,
                putih, dan warna custom. Semua proses berjalan lokal di browser.
              </p>
            </div>
            <ToolNav active="/background" />
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <aside className="rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-black text-slate-950">Pengaturan</h2>

            <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-sm font-bold text-slate-700 transition hover:bg-slate-100">
              <Upload size={18} />
              Upload Gambar
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {fileName && (
              <p className="mt-3 truncate rounded-xl bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-600">
                {fileName}
              </p>
            )}

            <div className="mt-6">
              <label className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700">
                <Pipette size={16} />
                Warna background asal
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={backgroundColor}
                  onChange={(event) => setBackgroundColor(event.target.value)}
                  className="h-11 w-14 cursor-pointer rounded-xl border border-slate-200 bg-white p-1"
                />
                <input
                  value={backgroundColor}
                  onChange={(event) => setBackgroundColor(event.target.value)}
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                />
              </div>
            </div>

            <div className="mt-6">
              <label className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700">
                <Eraser size={16} />
                Tolerance
              </label>
              <input
                type="range"
                min="8"
                max="120"
                value={tolerance}
                onChange={(event) => setTolerance(Number(event.target.value))}
                className="w-full accent-rose-600"
              />
              <p className="mt-1 text-sm font-semibold text-slate-500">
                {tolerance}
              </p>
            </div>

            <div className="mt-6">
              <label className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700">
                <PaintBucket size={16} />
                Output background
              </label>
              <div className="grid grid-cols-2 gap-2">
                {presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setTargetMode(preset.id)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-left text-sm font-bold transition ${
                      targetMode === preset.id
                        ? "border-slate-950 bg-slate-950 text-white"
                        : "border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className="h-5 w-5 rounded-full border border-slate-300"
                      style={{
                        background:
                          preset.color === "transparent"
                            ? "linear-gradient(45deg,#e2e8f0 25%,transparent 25%),linear-gradient(-45deg,#e2e8f0 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e2e8f0 75%),linear-gradient(-45deg,transparent 75%,#e2e8f0 75%)"
                            : preset.color,
                        backgroundSize:
                          preset.color === "transparent" ? "10px 10px" : null,
                        backgroundPosition:
                          preset.color === "transparent"
                            ? "0 0,0 5px,5px -5px,-5px 0"
                            : null,
                      }}
                    />
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {targetMode === "custom" && (
              <div className="mt-4 flex gap-2">
                <input
                  type="color"
                  value={customColor}
                  onChange={(event) => setCustomColor(event.target.value)}
                  className="h-11 w-14 cursor-pointer rounded-xl border border-slate-200 bg-white p-1"
                />
                <input
                  value={customColor}
                  onChange={(event) => setCustomColor(event.target.value)}
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                />
              </div>
            )}

            <button
              type="button"
              onClick={downloadResult}
              disabled={!sourceImage || isProcessing}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isProcessing ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Download size={18} />
              )}
              Download PNG
            </button>

            <p className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm font-semibold text-slate-600">
              {status}
            </p>
          </aside>

          <section className="rounded-2xl bg-white p-5 shadow-sm md:p-6">
            <div className="grid gap-5 xl:grid-cols-2">
              <PreviewPanel title="Original">
                {sourceImage ? (
                  <canvas ref={sourceCanvasRef} className="max-h-full max-w-full" />
                ) : (
                  <EmptyPreview />
                )}
              </PreviewPanel>

              <PreviewPanel title="Hasil">
                {sourceImage ? (
                  <div className="checkerboard flex h-full w-full items-center justify-center rounded-2xl">
                    <canvas
                      ref={resultCanvasRef}
                      className="max-h-full max-w-full"
                    />
                  </div>
                ) : (
                  <EmptyPreview />
                )}
              </PreviewPanel>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function PreviewPanel({ title, children }) {
  return (
    <div>
      <h2 className="mb-3 text-lg font-black text-slate-950">{title}</h2>
      <div className="flex min-h-[520px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-4">
        {children}
      </div>
    </div>
  );
}

function EmptyPreview() {
  return (
    <div className="flex flex-col items-center justify-center text-center text-slate-500">
      <ImagePlus size={44} />
      <p className="mt-3 text-sm font-bold">Belum ada gambar.</p>
    </div>
  );
}

function drawSource(image, canvas) {
  if (!canvas) return;

  const { width, height } = fitSize(
    image.naturalWidth,
    image.naturalHeight,
    maxCanvasSide,
  );
  const context = canvas.getContext("2d", { willReadFrequently: true });
  canvas.width = width;
  canvas.height = height;
  context.clearRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);
}

function fitSize(width, height, maxSide) {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
}

function sampleCornerColor(canvas) {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const width = canvas.width;
  const height = canvas.height;
  const size = Math.max(4, Math.floor(Math.min(width, height) * 0.035));
  const points = [
    [0, 0],
    [width - size, 0],
    [0, height - size],
    [width - size, height - size],
  ];
  const total = { r: 0, g: 0, b: 0, count: 0 };

  points.forEach(([x, y]) => {
    const pixels = context.getImageData(x, y, size, size).data;
    for (let index = 0; index < pixels.length; index += 4) {
      total.r += pixels[index];
      total.g += pixels[index + 1];
      total.b += pixels[index + 2];
      total.count += 1;
    }
  });

  return {
    r: Math.round(total.r / total.count),
    g: Math.round(total.g / total.count),
    b: Math.round(total.b / total.count),
  };
}

function buildEdgeMask(data, width, height, background, tolerance) {
  const length = width * height;
  const mask = new Uint8Array(length);
  const visited = new Uint8Array(length);
  const queue = new Int32Array(length);
  let head = 0;
  let tail = 0;

  function push(index) {
    if (visited[index]) return;
    visited[index] = 1;
    queue[tail] = index;
    tail += 1;
  }

  for (let x = 0; x < width; x += 1) {
    push(x);
    push((height - 1) * width + x);
  }

  for (let y = 0; y < height; y += 1) {
    push(y * width);
    push(y * width + width - 1);
  }

  while (head < tail) {
    const index = queue[head];
    head += 1;

    if (!isClose(data, index, background, tolerance)) continue;

    mask[index] = 1;
    const x = index % width;
    const y = Math.floor(index / width);

    if (x > 0) push(index - 1);
    if (x < width - 1) push(index + 1);
    if (y > 0) push(index - width);
    if (y < height - 1) push(index + width);
  }

  return mask;
}

function isClose(data, index, background, tolerance) {
  const pixel = index * 4;
  const dr = data[pixel] - background.r;
  const dg = data[pixel + 1] - background.g;
  const db = data[pixel + 2] - background.b;
  return Math.sqrt(dr * dr + dg * dg + db * db) <= tolerance;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Gambar gagal dibaca."));
    image.src = url;
  });
}

function hexToRgb(hex) {
  const normalized = hex.replace("#", "");
  const value = Number.parseInt(
    normalized.length === 3
      ? normalized
          .split("")
          .map((char) => char + char)
          .join("")
      : normalized,
    16,
  );

  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function rgbToHex({ r, g, b }) {
  return `#${[r, g, b]
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")}`;
}

function baseName(name) {
  return (
    name
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "") || "image"
  );
}
