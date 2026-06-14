"use client";

import { useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import {
  Archive,
  CheckCircle2,
  Download,
  FileImage,
  FileText,
  Loader2,
  RefreshCw,
  Upload,
} from "lucide-react";
import ToolNav from "@/components/ToolNav";

const converters = [
  {
    id: "word-to-pdf",
    title: "Word ke PDF",
    description: "DOC/DOCX menjadi PDF via LibreOffice server.",
    accept:
      ".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    output: "PDF",
    icon: FileText,
    engine: "office",
    target: "pdf",
  },
  {
    id: "pdf-to-word",
    title: "PDF ke Word",
    description: "PDF menjadi DOCX via LibreOffice server.",
    accept: "application/pdf,.pdf",
    output: "DOCX",
    icon: FileText,
    engine: "office",
    target: "docx",
  },
  {
    id: "pdf-to-png",
    title: "PDF ke PNG",
    description: "Render setiap halaman PDF menjadi gambar PNG.",
    accept: "application/pdf,.pdf",
    output: "PNG",
    icon: FileImage,
    engine: "browser-pdf",
  },
  {
    id: "image-format",
    title: "Image Converter",
    description: "PNG, JPG, WebP, dan format gambar browser lain.",
    accept: "image/*",
    output: "PNG/JPG/WebP",
    icon: FileImage,
    engine: "browser-image",
  },
];

const imageFormats = [
  { label: "PNG", value: "image/png", ext: "png" },
  { label: "JPG", value: "image/jpeg", ext: "jpg" },
  { label: "WebP", value: "image/webp", ext: "webp" },
];

export default function ConvertTool() {
  const inputRef = useRef(null);
  const [mode, setMode] = useState(converters[0].id);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isConverting, setIsConverting] = useState(false);
  const [results, setResults] = useState([]);
  const [imageFormat, setImageFormat] = useState("image/png");
  const [pdfScale, setPdfScale] = useState(2);

  const selected = useMemo(
    () => converters.find((item) => item.id === mode) || converters[0],
    [mode],
  );

  function selectMode(nextMode) {
    cleanupResults(results);
    setMode(nextMode);
    setFile(null);
    setStatus("");
    setError("");
    setResults([]);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleFileChange(event) {
    cleanupResults(results);
    setFile(event.target.files?.[0] || null);
    setResults([]);
    setStatus("");
    setError("");
  }

  async function convertFile() {
    if (!file) {
      setError("Pilih file dulu.");
      return;
    }

    cleanupResults(results);
    setError("");
    setResults([]);
    setIsConverting(true);

    try {
      if (selected.engine === "office") {
        await convertOfficeFile();
      }

      if (selected.engine === "browser-pdf") {
        await convertPdfToPng();
      }

      if (selected.engine === "browser-image") {
        await convertImage();
      }
    } catch (conversionError) {
      setError(conversionError.message || "Konversi gagal.");
    } finally {
      setIsConverting(false);
    }
  }

  async function convertOfficeFile() {
    setStatus("Mengirim file ke converter Office...");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("target", selected.target);

    const response = await fetch("/api/convert/office", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      throw new Error(payload?.message || "Konversi Office gagal.");
    }

    const blob = await response.blob();
    const extension = selected.target === "pdf" ? "pdf" : "docx";
    const result = {
      name: `${baseName(file.name)}.${extension}`,
      blob,
      url: URL.createObjectURL(blob),
      type: "file",
    };

    setResults([result]);
    setStatus("Konversi selesai.");
  }

  async function convertPdfToPng() {
    setStatus("Membaca PDF...");

    const pdfjsLib = await import("pdfjs-dist/build/pdf.mjs");
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url,
    ).toString();

    const loadingTask = pdfjsLib.getDocument({
      data: await file.arrayBuffer(),
    });
    const pdf = await loadingTask.promise;
    const generated = [];
    const zip = new JSZip();

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      setStatus(`Render halaman ${pageNumber} dari ${pdf.numPages}...`);

      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: Number(pdfScale) });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);

      await page.render({ canvasContext: context, viewport }).promise;

      const blob = await canvasToBlob(canvas, "image/png");
      const name = `${baseName(file.name)}-page-${String(pageNumber).padStart(
        2,
        "0",
      )}.png`;

      zip.file(name, blob);
      generated.push({
        name,
        blob,
        url: URL.createObjectURL(blob),
        type: "image",
      });
    }

    setStatus("Membuat ZIP...");
    const zipBlob = await zip.generateAsync({ type: "blob" });
    generated.unshift({
      name: `${baseName(file.name)}-png-pages.zip`,
      blob: zipBlob,
      url: URL.createObjectURL(zipBlob),
      type: "zip",
    });

    setResults(generated);
    setStatus("Konversi selesai.");
  }

  async function convertImage() {
    setStatus("Mengubah format gambar...");

    const format = imageFormats.find((item) => item.value === imageFormat);
    const image = await loadImage(URL.createObjectURL(file));
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    if (imageFormat === "image/jpeg") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    context.drawImage(image, 0, 0);

    const blob = await canvasToBlob(
      canvas,
      imageFormat,
      imageFormat === "image/jpeg" ? 0.92 : undefined,
    );

    setResults([
      {
        name: `${baseName(file.name)}.${format.ext}`,
        blob,
        url: URL.createObjectURL(blob),
        type: "image",
      },
    ]);
    setStatus("Konversi selesai.");
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 rounded-2xl bg-white p-5 shadow-sm md:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold text-teal-700">
                Utility Tool
              </p>
              <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">
                File Converter
              </h1>
              <p className="mt-2 max-w-2xl text-slate-600">
                Konversi PDF, Word, dan gambar dalam satu tempat. PDF ke PNG
                dan image converter berjalan langsung di browser.
              </p>
            </div>
            <ToolNav active="/convert" />
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <aside className="rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-black text-slate-950">
              Pilih Konversi
            </h2>

            <div className="mt-4 grid gap-3">
              {converters.map((item) => {
                const Icon = item.icon;
                const active = item.id === mode;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectMode(item.id)}
                    className={`flex gap-3 rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-slate-950 bg-slate-950 text-white"
                        : "border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <Icon size={22} className="mt-0.5 shrink-0" />
                    <span>
                      <span className="block font-black">{item.title}</span>
                      <span
                        className={`mt-1 block text-sm ${
                          active ? "text-slate-200" : "text-slate-500"
                        }`}
                      >
                        {item.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          <section className="rounded-2xl bg-white p-5 shadow-sm md:p-6">
            <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
              <div>
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-2xl font-black text-slate-950">
                      {selected.title}
                    </h2>
                    <p className="mt-1 text-sm font-semibold text-slate-500">
                      Output: {selected.output}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={convertFile}
                    disabled={isConverting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-bold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isConverting ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <RefreshCw size={18} />
                    )}
                    Convert
                  </button>
                </div>

                <label className="mt-6 flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:bg-slate-100">
                  <Upload size={36} className="text-slate-500" />
                  <span className="mt-4 text-lg font-black text-slate-950">
                    {file ? file.name : "Upload file"}
                  </span>
                  <span className="mt-2 text-sm text-slate-500">
                    Klik area ini untuk memilih file sesuai mode konversi.
                  </span>
                  <input
                    ref={inputRef}
                    type="file"
                    accept={selected.accept}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {selected.engine === "browser-image" && (
                  <div className="mt-5">
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                      Format output
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {imageFormats.map((format) => (
                        <button
                          key={format.value}
                          type="button"
                          onClick={() => setImageFormat(format.value)}
                          className={`rounded-xl border px-4 py-2 text-sm font-bold transition ${
                            imageFormat === format.value
                              ? "border-teal-700 bg-teal-700 text-white"
                              : "border-slate-200 text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {format.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selected.engine === "browser-pdf" && (
                  <div className="mt-5">
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                      Kualitas render
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="3"
                      step="0.5"
                      value={pdfScale}
                      onChange={(event) => setPdfScale(event.target.value)}
                      className="w-full accent-teal-700"
                    />
                    <p className="mt-1 text-sm text-slate-500">
                      Scale {pdfScale}x
                    </p>
                  </div>
                )}

                {selected.engine === "office" && (
                  <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    Word/PDF Office diproses melalui API lokal. Install
                    LibreOffice di server agar konversi ini aktif.
                  </div>
                )}

                {(status || error) && (
                  <div
                    className={`mt-5 rounded-2xl border p-4 text-sm font-semibold ${
                      error
                        ? "border-red-200 bg-red-50 text-red-700"
                        : "border-teal-200 bg-teal-50 text-teal-800"
                    }`}
                  >
                    {error || status}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 p-4">
                <h3 className="text-lg font-black text-slate-950">Hasil</h3>

                {results.length === 0 ? (
                  <div className="mt-4 flex min-h-[260px] flex-col items-center justify-center rounded-2xl bg-slate-50 p-6 text-center text-slate-500">
                    <Archive size={36} />
                    <p className="mt-3 text-sm font-semibold">
                      File hasil akan muncul di sini.
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {results.map((result) => (
                      <a
                        key={result.url}
                        href={result.url}
                        download={result.name}
                        className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3 transition hover:bg-slate-50"
                      >
                        {result.type === "image" ? (
                          <img
                            src={result.url}
                            alt={result.name}
                            className="h-12 w-12 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
                            <Download size={20} />
                          </div>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-black text-slate-800">
                            {result.name}
                          </span>
                          <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-teal-700">
                            <CheckCircle2 size={14} />
                            Download
                          </span>
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Browser gagal membuat file output."));
      },
      type,
      quality,
    );
  });
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Gambar gagal dibaca."));
    image.src = url;
  });
}

function baseName(name) {
  return (
    name
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "") || "converted"
  );
}

function cleanupResults(items) {
  items.forEach((item) => {
    if (item?.url) URL.revokeObjectURL(item.url);
  });
}
