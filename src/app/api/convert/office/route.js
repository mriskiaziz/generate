import { randomUUID } from "crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "fs/promises";
import { basename, extname, join } from "path";
import { tmpdir } from "os";
import { spawn } from "child_process";

export const runtime = "nodejs";

const targetFormats = {
  pdf: {
    convertTo: "pdf",
    contentType: "application/pdf",
    extension: ".pdf",
  },
  docx: {
    convertTo: "docx",
    contentType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    extension: ".docx",
  },
};

const sofficeCandidates = [
  "soffice",
  "libreoffice",
  "C:\\Program Files\\LibreOffice\\program\\soffice.exe",
  "C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe",
];

export async function POST(request) {
  const formData = await request.formData();
  const file = formData.get("file");
  const target = formData.get("target");
  const config = targetFormats[target];

  if (!file || typeof file === "string") {
    return Response.json({ message: "File tidak ditemukan." }, { status: 400 });
  }

  if (!config) {
    return Response.json(
      { message: "Format target belum didukung." },
      { status: 400 },
    );
  }

  const workDir = join(tmpdir(), `converter-${randomUUID()}`);
  await mkdir(workDir, { recursive: true });

  try {
    const sourceExt = extname(file.name) || ".input";
    const sourceName = `source${sourceExt}`;
    const sourcePath = join(workDir, sourceName);
    await writeFile(sourcePath, Buffer.from(await file.arrayBuffer()));

    await runLibreOffice(sourcePath, config.convertTo, workDir);

    const files = await readdir(workDir);
    const outputName = files.find(
      (item) =>
        item.toLowerCase().endsWith(config.extension) &&
        item.toLowerCase() !== sourceName.toLowerCase(),
    );

    if (!outputName) {
      return Response.json(
        {
          message:
            "Konversi selesai tetapi file output tidak ditemukan. Coba file lain atau cek instalasi LibreOffice.",
        },
        { status: 500 },
      );
    }

    const outputBuffer = await readFile(join(workDir, outputName));
    const downloadName = `${cleanBaseName(file.name)}${config.extension}`;

    return new Response(outputBuffer, {
      headers: {
        "Content-Type": config.contentType,
        "Content-Disposition": `attachment; filename="${downloadName}"`,
      },
    });
  } catch (error) {
    return Response.json(
      {
        message:
          error.code === "ENGINE_MISSING"
            ? "Konversi Word/PDF membutuhkan LibreOffice di server. Install LibreOffice lalu coba lagi."
            : error.message || "Konversi gagal.",
      },
      { status: error.code === "ENGINE_MISSING" ? 501 : 500 },
    );
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
}

async function runLibreOffice(sourcePath, target, outDir) {
  let lastError = null;

  for (const command of sofficeCandidates) {
    try {
      await runCommand(command, [
        "--headless",
        "--convert-to",
        target,
        "--outdir",
        outDir,
        sourcePath,
      ]);
      return;
    } catch (error) {
      lastError = error;
      if (error.code !== "ENOENT") {
        throw error;
      }
    }
  }

  const error = new Error(lastError?.message || "LibreOffice tidak ditemukan.");
  error.code = "ENGINE_MISSING";
  throw error;
}

function runCommand(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { windowsHide: true });
    let stderr = "";

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(stderr || `LibreOffice keluar dengan kode ${code}.`));
    });
  });
}

function cleanBaseName(name) {
  const withoutExt = basename(name, extname(name));
  return (
    withoutExt
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "") || "converted"
  );
}
