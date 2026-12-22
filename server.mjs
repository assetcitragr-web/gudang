import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4173);
const DATA_DIR = path.join(__dirname, ".data");
const DATA_FILE = path.join(DATA_DIR, "state.json");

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
  return {
    version: 1,
    updatedAt: null,
    orang: AWAL_ORANG,
    sesi: [],
    absenTersimpan: false,
    tanggalAbsen: null,
  };
}

function bacaState() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return keadaanAwal();
  }
}

function tulisState(state) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2));
}

function kirimJson(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(body));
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

  if (url.pathname === "/api/state") {
    try {
      if (req.method === "GET") {
        kirimJson(res, 200, { ok: true, shared: true, state: bacaState() });
        return;
      }
      if (req.method === "PUT") {
        const body = await bacaBody(req);
        const state = body && body.state ? body.state : body;
        if (!state || !Array.isArray(state.orang) || !Array.isArray(state.sesi)) {
          kirimJson(res, 400, { ok: false, error: "Data tidak lengkap." });
          return;
        }
        const tersimpan = {
          version: 1,
          updatedAt: new Date().toISOString(),
          orang: state.orang,
          sesi: state.sesi,
          absenTersimpan: Boolean(state.absenTersimpan),
          tanggalAbsen: state.tanggalAbsen || null,
        };
        tulisState(tersimpan);
        kirimJson(res, 200, { ok: true, shared: true, state: tersimpan });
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
