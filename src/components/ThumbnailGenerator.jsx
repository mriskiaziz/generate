"use client";

import { useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import {
  Download,
  Image as ImageIcon,
  Laptop,
  MonitorSmartphone,
  Palette,
  Smartphone,
  Upload,
  X,
} from "lucide-react";
import ToolNav from "@/components/ToolNav";

const themes = {
  blue: {
    name: "Blue Tech",
    bg: "from-blue-50 via-white to-blue-100",
    blob1: "bg-blue-300/40",
    blob2: "bg-cyan-200/50",
    swatch: "bg-blue-600",
    title: "text-slate-950",
    accent: "text-blue-600",
    line: "bg-blue-600",
    ring: "ring-blue-100",
    button: "bg-blue-600",
  },
  brown: {
    name: "Brown Gold",
    bg: "from-amber-50 via-white to-orange-100",
    blob1: "bg-amber-300/40",
    blob2: "bg-orange-200/50",
    swatch: "bg-amber-700",
    title: "text-stone-950",
    accent: "text-amber-700",
    line: "bg-amber-700",
    ring: "ring-amber-100",
    button: "bg-amber-700",
  },
  green: {
    name: "Green Medical",
    bg: "from-emerald-50 via-white to-teal-100",
    blob1: "bg-teal-300/40",
    blob2: "bg-emerald-200/50",
    swatch: "bg-teal-600",
    title: "text-slate-950",
    accent: "text-teal-600",
    line: "bg-teal-600",
    ring: "ring-teal-100",
    button: "bg-teal-600",
  },
  red: {
    name: "Red Corporate",
    bg: "from-red-50 via-white to-slate-100",
    blob1: "bg-red-300/35",
    blob2: "bg-slate-300/50",
    swatch: "bg-red-600",
    title: "text-slate-950",
    accent: "text-red-600",
    line: "bg-red-600",
    ring: "ring-red-100",
    button: "bg-red-600",
  },
  indigo: {
    name: "Indigo SaaS",
    bg: "from-indigo-50 via-white to-sky-100",
    blob1: "bg-indigo-300/35",
    blob2: "bg-sky-200/55",
    swatch: "bg-indigo-600",
    title: "text-slate-950",
    accent: "text-indigo-600",
    line: "bg-indigo-600",
    ring: "ring-indigo-100",
    button: "bg-indigo-600",
  },
  violet: {
    name: "Violet Studio",
    bg: "from-violet-50 via-white to-fuchsia-100",
    blob1: "bg-violet-300/35",
    blob2: "bg-fuchsia-200/50",
    swatch: "bg-violet-600",
    title: "text-slate-950",
    accent: "text-violet-600",
    line: "bg-violet-600",
    ring: "ring-violet-100",
    button: "bg-violet-600",
  },
  rose: {
    name: "Rose Product",
    bg: "from-rose-50 via-white to-pink-100",
    blob1: "bg-rose-300/35",
    blob2: "bg-pink-200/55",
    swatch: "bg-rose-600",
    title: "text-slate-950",
    accent: "text-rose-600",
    line: "bg-rose-600",
    ring: "ring-rose-100",
    button: "bg-rose-600",
  },
  cyan: {
    name: "Cyan Fresh",
    bg: "from-cyan-50 via-white to-emerald-100",
    blob1: "bg-cyan-300/40",
    blob2: "bg-emerald-200/55",
    swatch: "bg-cyan-600",
    title: "text-slate-950",
    accent: "text-cyan-700",
    line: "bg-cyan-700",
    ring: "ring-cyan-100",
    button: "bg-cyan-700",
  },
  slate: {
    name: "Slate Minimal",
    bg: "from-slate-100 via-white to-zinc-200",
    blob1: "bg-slate-300/45",
    blob2: "bg-zinc-300/45",
    swatch: "bg-slate-800",
    title: "text-slate-950",
    accent: "text-slate-700",
    line: "bg-slate-800",
    ring: "ring-slate-100",
    button: "bg-slate-800",
  },
  lime: {
    name: "Lime Startup",
    bg: "from-lime-50 via-white to-green-100",
    blob1: "bg-lime-300/40",
    blob2: "bg-green-200/50",
    swatch: "bg-lime-600",
    title: "text-slate-950",
    accent: "text-lime-700",
    line: "bg-lime-700",
    ring: "ring-lime-100",
    button: "bg-lime-700",
  },
  orange: {
    name: "Orange Launch",
    bg: "from-orange-50 via-white to-yellow-100",
    blob1: "bg-orange-300/40",
    blob2: "bg-yellow-200/55",
    swatch: "bg-orange-600",
    title: "text-slate-950",
    accent: "text-orange-600",
    line: "bg-orange-600",
    ring: "ring-orange-100",
    button: "bg-orange-600",
  },
};

const deviceOptions = [
  { value: "laptop", label: "Laptop", icon: Laptop },
  { value: "mobile", label: "Mobile", icon: Smartphone },
  { value: "mixed", label: "Laptop + Mobile", icon: MonitorSmartphone },
];

export default function ThumbnailGenerator() {
  const previewRef = useRef(null);

  const [title, setTitle] = useState("Contoh judul project dengan nama panjang");
  const [brand, setBrand] = useState("Nama Project");
  const [subtitle, setSubtitle] = useState(
    "Landing Page - Dashboard Admin - Dashboard User",
  );
  const [theme, setTheme] = useState("blue");
  const [device, setDevice] = useState("mixed");
  const [logo, setLogo] = useState(null);
  const [screenshots, setScreenshots] = useState([]);
  const [isDownloading, setIsDownloading] = useState(false);

  const selectedTheme = themes[theme];

  const titleParts = useMemo(() => {
    const words = title.trim().split(" ").filter(Boolean);
    if (words.length <= 1) return { before: title, last: "" };
    return {
      before: words.slice(0, -1).join(" "),
      last: words.slice(-1).join(""),
    };
  }, [title]);

  function revokeUrl(item) {
    if (item?.url) URL.revokeObjectURL(item.url);
  }

  function handleLogoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (logo) revokeUrl(logo);

    setLogo({
      file,
      url: URL.createObjectURL(file),
      name: file.name,
    });
  }

  function handleScreenshotsChange(event) {
    const files = Array.from(event.target.files || []).slice(0, 3);

    screenshots.forEach(revokeUrl);

    const mapped = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
      name: file.name,
    }));

    setScreenshots(mapped);
  }

  function removeLogo() {
    if (logo) revokeUrl(logo);
    setLogo(null);
  }

  function removeScreenshot(index) {
    setScreenshots((prev) => {
      const item = prev[index];
      revokeUrl(item);
      return prev.filter((_, i) => i !== index);
    });
  }

  async function downloadThumbnail() {
    if (!previewRef.current) return;

    try {
      setIsDownloading(true);

      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
        allowTaint: true,
      });

      const slug =
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, "") || "thumbnail";

      const link = document.createElement("a");
      link.download = `${slug}-thumbnail.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold text-blue-600">
                Portfolio Tool
              </p>
              <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">
                Thumbnail Generator
              </h1>
              <p className="mt-2 max-w-2xl text-slate-600">
                Upload 1 sampai 3 screenshot project, tambah logo opsional, lalu
                download thumbnail PNG untuk website portofolio.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:items-end">
              <ToolNav active="/" />
              <button
                onClick={downloadThumbnail}
                disabled={isDownloading}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 font-bold text-white shadow-lg transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Download size={20} />
                {isDownloading ? "Memproses..." : "Download PNG"}
              </button>
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <ControlPanel
            title={title}
            setTitle={setTitle}
            brand={brand}
            setBrand={setBrand}
            subtitle={subtitle}
            setSubtitle={setSubtitle}
            theme={theme}
            setTheme={setTheme}
            device={device}
            setDevice={setDevice}
            logo={logo}
            removeLogo={removeLogo}
            screenshots={screenshots}
            removeScreenshot={removeScreenshot}
            handleLogoChange={handleLogoChange}
            handleScreenshotsChange={handleScreenshotsChange}
          />

          <section className="overflow-auto rounded-3xl bg-white p-4 shadow-sm md:p-6">
            <p className="mb-3 text-sm font-bold text-slate-500">
              Preview 16:9 - 1600 x 900
            </p>

            <div
              ref={previewRef}
              className={`relative h-[900px] w-[1600px] overflow-hidden rounded-[46px] bg-gradient-to-br ${selectedTheme.bg} p-[72px]`}
            >
              <BackgroundDecor theme={selectedTheme} />

              <div className="relative z-10 grid h-full grid-cols-[42%_58%] items-center gap-10">
                <section className="pt-8">
                  <BrandHeader logo={logo} brand={brand} />

                  <h2
                    className={`mt-24 max-w-[620px] text-[82px] font-black leading-[0.98] tracking-[-0.05em] ${selectedTheme.title}`}
                  >
                    {titleParts.before}
                    {titleParts.last && (
                      <>
                        {" "}
                        <span className={selectedTheme.accent}>
                          {titleParts.last}
                        </span>
                      </>
                    )}
                  </h2>

                  <div
                    className={`mt-10 h-[6px] w-20 rounded-full ${selectedTheme.line}`}
                  />

                  <p className="mt-8 max-w-[620px] text-[28px] font-medium leading-relaxed text-slate-600">
                    {subtitle}
                  </p>
                </section>

                <section className="relative flex h-full items-center justify-center">
                  {device === "laptop" && (
                    <LaptopMockup screenshot={screenshots[0]} large />
                  )}

                  {device === "mobile" && (
                    <MobileMockups screenshots={screenshots} />
                  )}

                  {device === "mixed" && (
                    <MixedMockup screenshots={screenshots} />
                  )}
                </section>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function ControlPanel({
  title,
  setTitle,
  brand,
  setBrand,
  subtitle,
  setSubtitle,
  theme,
  setTheme,
  device,
  setDevice,
  logo,
  removeLogo,
  screenshots,
  removeScreenshot,
  handleLogoChange,
  handleScreenshotsChange,
}) {
  return (
    <aside className="rounded-3xl bg-white p-6 shadow-sm">
      <h2 className="text-xl font-black text-slate-950">Pengaturan</h2>

      <div className="mt-6 space-y-5">
        <Field label="Judul Project">
          <textarea
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            rows={3}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
        </Field>

        <Field label="Brand / Nama Project">
          <input
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
        </Field>

        <Field label="Subtitle / Tech Stack">
          <input
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
        </Field>

        <Field label="Upload Logo (Opsional)">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 px-4 py-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
            <Upload size={18} />
            Pilih Logo
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoChange}
              className="hidden"
            />
          </label>

          {logo && (
            <FileChip name={logo.name} image={logo.url} onRemove={removeLogo} />
          )}

          {!logo && (
            <p className="mt-2 text-xs text-slate-500">
              Jika tidak upload logo, nama brand akan dipakai sebagai pengganti.
            </p>
          )}
        </Field>

        <Field label="Upload Screenshot (1-3 Gambar)">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 px-4 py-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
            <ImageIcon size={18} />
            Pilih Screenshot
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleScreenshotsChange}
              className="hidden"
            />
          </label>

          <div className="mt-3 space-y-2">
            {screenshots.map((item, index) => (
              <FileChip
                key={item.url}
                name={`Screenshot ${index + 1}: ${item.name}`}
                image={item.url}
                onRemove={() => removeScreenshot(index)}
              />
            ))}
          </div>

          <p className="mt-2 text-xs text-slate-500">
            Boleh 1, 2, atau 3 gambar. Jika upload lebih dari 3, sistem hanya mengambil 3 file pertama.
          </p>
        </Field>

        <Field label="Jenis Device">
          <div className="grid gap-2">
            {deviceOptions.map((option) => {
              const Icon = option.icon;
              const active = device === option.value;

              return (
                <button
                  type="button"
                  key={option.value}
                  onClick={() => setDevice(option.value)}
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left font-semibold transition ${active
                    ? "border-slate-950 bg-slate-950 text-white"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                >
                  <Icon size={18} />
                  {option.label}
                </button>
              );
            })}
          </div>
        </Field>

        <Field label="Tema Warna">
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(themes).map(([key, item]) => {
              const active = theme === key;
              return (
                <button
                  type="button"
                  key={key}
                  onClick={() => setTheme(key)}
                  className={`flex items-center gap-2 rounded-2xl border px-3 py-3 text-left text-sm font-bold transition ${active
                    ? "border-slate-950 bg-slate-950 text-white"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                >
                  <span className={`h-4 w-4 rounded-full ${item.swatch}`} />
                  {item.name}
                </button>
              );
            })}
          </div>
        </Field>
      </div>
    </aside>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold text-slate-700">
        {label}
      </label>
      {children}
    </div>
  );
}

function FileChip({ name, image, onRemove }) {
  return (
    <div className="mt-3 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-2">
      <img
        src={image}
        alt={name}
        className="h-10 w-10 rounded-xl object-cover"
      />
      <p className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700">
        {name}
      </p>
      <button
        type="button"
        onClick={onRemove}
        className="rounded-xl p-2 text-slate-500 hover:bg-white hover:text-red-600"
      >
        <X size={16} />
      </button>
    </div>
  );
}

function BackgroundDecor({ theme }) {
  return (
    <>
      <div
        className={`absolute -right-24 -top-28 h-[460px] w-[460px] rounded-full ${theme.blob1} blur-3xl`}
      />
      <div
        className={`absolute -bottom-40 -left-20 h-[520px] w-[520px] rounded-full ${theme.blob2} blur-3xl`}
      />
      <div className="absolute left-[55%] top-0 h-[360px] w-[360px] rounded-full border border-white/80" />
      <div className="absolute bottom-20 left-16 h-40 w-40 rounded-full border border-white/70" />
      <div className="absolute bottom-12 left-0 h-[220px] w-[500px] rounded-full bg-white/30 blur-2xl" />
    </>
  );
}

function BrandHeader({ logo, brand }) {
  return (
    <div className="flex items-center gap-5">
      {logo ? (
        <img
          src={logo.url}
          alt={brand}
          className="max-h-[86px] max-w-[280px] object-contain"
        />
      ) : (
        <div className="flex h-[86px] min-w-[240px] items-center rounded-3xl border border-slate-200 bg-white/70 px-7 shadow-sm">
          <span className="text-[34px] font-black tracking-tight text-slate-950">
            {brand}
          </span>
        </div>
      )}
    </div>
  );
}

function LaptopMockup({ screenshot, large = false }) {
  const screenshotSrc =
    typeof screenshot === "string" ? screenshot : screenshot?.url;
  const mockupWidth = large ? "w-[850px]" : "w-[720px]";

  return (
    <div className={`relative aspect-[1448/1086] ${mockupWidth}`}>
      <img
        src="/laptop.png"
        alt="Laptop mockup"
        className="absolute inset-0 z-10 h-full w-full object-contain"
      />

      <div
        className="absolute z-20 overflow-hidden bg-white"
        style={{
          left: "13.2%",
          top: "11.8%",
          width: "62.2%",
          height: "55.1%",
          clipPath: "polygon(0 2%, 94.7% 0, 100% 94.8%, 2% 100%)",
        }}
      >
        {screenshotSrc ? (
          <img
            src={screenshotSrc}
            alt="Screenshot"
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[22px] font-bold text-slate-400">
            Upload screenshot
          </div>
        )}
      </div>

      <div
        className="absolute z-30 bg-black"
        style={{
          left: "40%",
          top: "11.5%",
          width: "7.4%",
          height: "2.4%",
          borderBottomLeftRadius: "8px",
          borderBottomRightRadius: "8px",
        }}
      />
    </div>
  );
}

function MobileMockups({ screenshots = [] }) {
  const items = screenshots.length ? screenshots : [null];

  return (
    <div className="flex items-end justify-center gap-8">
      {items.map((screenshot, index) => (
        <div
          key={screenshot?.url || "empty-mobile"}
          className={`device-screen h-[560px] w-[270px] overflow-hidden rounded-[48px] border-[14px] border-slate-950 bg-white shadow-soft ${items.length === 3 && index === 1 ? "-translate-y-14" : ""
            } ${items.length > 1 && index === 0
              ? "rotate-[-6deg]"
              : items.length > 1 && index === items.length - 1
                ? "rotate-[6deg]"
                : ""
            }`}
        >
          {screenshot?.url ? (
            <img
              src={screenshot.url}
              alt={`Screenshot ${index + 1}`}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <Placeholder text="Upload screenshot" small />
          )}
        </div>
      ))}
    </div>
  );
}

function MixedMockup({ screenshots = [] }) {
  if (screenshots.length <= 1) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <LaptopMockup screenshot={screenshots[0]} large />
      </div>
    );
  }

  if (screenshots.length === 2) {
    return (
      <div className="relative h-full w-full">
        <div className="absolute left-0 top-[120px]">
          <LaptopMockup screenshot={screenshots[0]} large />
        </div>

        <div className="absolute bottom-[70px] right-[60px]">
          <FloatingPanel screenshot={screenshots[1]} wide />
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <div className="absolute left-0 top-[120px]">
        <LaptopMockup screenshot={screenshots[0]} large />
      </div>

      <div className="absolute bottom-[80px] left-[120px]">
        <FloatingPanel screenshot={screenshots[1]} />
      </div>

      <div className="absolute bottom-[45px] right-[35px]">
        <FloatingPanel screenshot={screenshots[2]} wide />
      </div>
    </div>
  );
}

function FloatingPanel({ screenshot, wide = false }) {
  return (
    <div
      className={`device-screen overflow-hidden rounded-[28px] border border-white/70 bg-white shadow-soft ring-8 ring-white/40 ${wide ? "h-[330px] w-[520px]" : "h-[320px] w-[420px]"
        }`}
    >
      {screenshot?.url ? (
        <img
          src={screenshot.url}
          alt="Supporting screenshot"
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <Placeholder text="Screenshot pendukung" small />
      )}
    </div>
  );
}

function Placeholder({ text, small = false }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-white text-slate-400">
      <ImageIcon size={small ? 32 : 54} />
      <p className={`mt-3 font-bold ${small ? "text-sm" : "text-lg"}`}>
        {text}
      </p>
    </div>
  );
}
