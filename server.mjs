import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gabungState, jejakMasukAda, normalisasiState, sidikState } from "./lib/state-merge.js";
import {
  ambilDaftarDariRespons,
  hariIniWib,
  kelompokForecastTanggal,
  rapikanForecastDaftar,
  saringForecastTanggal,
} from "./lib/forecast.js";
import { forecastAtauBawaan } from "./lib/forecast-bawaan.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4173);
const DATA_DIR = path.join(__dirname, ".data");
const DATA_FILE = process.env.STATE_FILE || path.join(DATA_DIR, "state.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

const AWAL_ORANG = [
  { nama: "Petugas QC 1 (Contoh)", tim: "QC", absen: false },
  { nama: "Petugas QC 2 (Contoh)", tim: "QC", absen: false },
  { nama: "Petugas QC 3 (Contoh)", tim: "QC", absen: true },
  { nama: "Petugas Packing 1 (Contoh)", tim: "Packing", absen: false },
  { nama: "Petugas Packing 2 (Contoh)", tim: "Packing", absen: false },
  { nama: "Petugas Packing 3 (Contoh)", tim: "Packing", absen: true },
];

function keadaanAwal() {
  return normalisasiState({
    version: 1,
    updatedAt: null,
    orang: AWAL_ORANG,
    sesi: [],
    absenTersimpan: false,
    tanggalAbsen: null,
  });
}

function bacaState() {
  try {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    if (!data || !Array.isArray(data.orang) || !Array.isArray(data.sesi)) return keadaanAwal();
    return normalisasiState(data);
  } catch {
    return keadaanAwal();
  }
}

function tulisState(state) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2));
}

function kirimJson(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(body));
}

function balasan(state) {
  const normal = normalisasiState(state);
  return { ok: true, shared: true, revision: normal.revision, sidik: sidikState(normal), state: normal };
}

function simpanGabungan(masuk) {
  let terakhir = null;
  for (let percobaan = 0; percobaan < 5; percobaan += 1) {
    const tersimpan = bacaState();
    const gabungan = gabungState(tersimpan, masuk);
    gabungan.revision = (Number(tersimpan.revision) || 0) + 1;
    gabungan.updatedAt = new Date().toISOString();
    tulisState(gabungan);
    terakhir = bacaState();
    if (Number(terakhir.revision) === Number(gabungan.revision) && jejakMasukAda(terakhir, masuk)) {
      return terakhir;
    }
  }
  return terakhir || bacaState();
}

function bacaBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      try {
        const teks = Buffer.concat(chunks).toString("utf8");
        resolve(teks ? JSON.parse(teks) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host}`);

  if (url.pathname === "/api/forecast") {
    try {
      if (req.method !== "GET") {
        kirimJson(res, 405, { ok: false, error: "Metode tidak didukung." });
        return;
      }
      const semua = url.searchParams.get("semua") === "1";
      const tanggal = url.searchParams.get("tanggal") || hariIniWib();
      const state = bacaState();
      let daftar = rapikanForecastDaftar(state.forecastBarangMasuk);
      let sumber = "tersimpan";
      let forecastSyncedAt = state.forecastSyncedAt || null;
      if (process.env.PRINTHINK_API_TOKEN) {
        try {
          const live = await fetch("https://sistem.printhink.id/api?type=getpost&url=productionEntryItem/getAll&halaman=50&noHalaman=1", {
            headers: { Authorization: `Bearer ${process.env.PRINTHINK_API_TOKEN}` },
          });
          if (live.ok) {
            const mapped = rapikanForecastDaftar(ambilDaftarDariRespons(await live.json()));
            if (mapped.length > 0) {
              daftar = mapped;
              sumber = "printhink";
              forecastSyncedAt = new Date().toISOString();
            }
          }
        } catch {
          /* pakai data tersimpan */
        }
      }
      if (!daftar.length) {
        daftar = rapikanForecastDaftar(forecastAtauBawaan(daftar));
        sumber = "bawaan";
      }
      const tersaring = saringForecastTanggal(daftar, tanggal, semua);
      kirimJson(res, 200, {
        ok: true,
        sumber,
        tanggal: semua ? null : tanggal,
        semua,
        forecastSyncedAt,
        forecastBarangMasuk: tersaring,
        kelompok: kelompokForecastTanggal(semua ? daftar : tersaring),
      });
    } catch {
      kirimJson(res, 500, { ok: false, error: "Gagal membaca forecast." });
    }
    return;
  }

  if (url.pathname === "/api/state") {
    try {
      if (req.method === "GET") {
        kirimJson(res, 200, balasan(bacaState()));
        return;
      }
      if (req.method === "PUT") {
        const body = await bacaBody(req);
        const state = body && body.state ? body.state : body;
        if (!state || !Array.isArray(state.orang) || !Array.isArray(state.sesi)) {
          kirimJson(res, 400, { ok: false, error: "Data tidak lengkap." });
          return;
        }
        kirimJson(res, 200, balasan(simpanGabungan(state)));
        return;
      }
      kirimJson(res, 405, { ok: false, error: "Metode tidak didukung." });
    } catch {
      kirimJson(res, 500, { ok: false, error: "Gagal menyimpan atau membaca data." });
    }
    return;
  }

  let berkas = url.pathname === "/" ? "/index.html" : url.pathname;
  berkas = path.normalize(berkas).replace(/^(\.\.[/\\])+/, "");
  const penuh = path.join(__dirname, berkas);
  if (!penuh.startsWith(__dirname)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  fs.readFile(penuh, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(penuh)] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Uji coba QC dan Packing: http://127.0.0.1:${PORT}`);
});
