import { Pool } from "pg";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gabungState, normalisasiState, sidikState } from "./lib/state-merge.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
if (process.env.VPS_ENV_FILE) process.loadEnvFile(process.env.VPS_ENV_FILE);
const PORT = Number(process.env.PORT || 4173);
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL wajib diisi untuk Gudang.");
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 5000 });
pool.on("error", error => console.error("PostgreSQL", error.code));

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

await pool.query(`CREATE TABLE IF NOT EXISTS qc_packing_state (
  id smallint PRIMARY KEY CHECK (id = 1),
  state jsonb NOT NULL CHECK (jsonb_typeof(state) = 'object')
)`);

if (process.argv[2] === "--migrate") {
  await pool.end();
  console.log("Skema QC dan Packing siap.");
  process.exit(0);
}

if (process.argv[2] === "--import") {
  const source = JSON.parse(fs.readFileSync(process.argv[3], "utf8"));
  const data = source.state ?? source;
  if (!Array.isArray(data.orang) || !Array.isArray(data.sesi)) throw new Error("Format QC tidak valid.");
  // A duplicate primary key must stop the import, never replace existing work.
  await pool.query("INSERT INTO qc_packing_state VALUES (1, $1)", [normalisasiState(data)]);
  await pool.end();
  console.log("Impor QC dan Packing selesai.");
  process.exit(0);
}

await pool.query("INSERT INTO qc_packing_state VALUES (1, $1) ON CONFLICT DO NOTHING", [keadaanAwal()]);

async function bacaState(client = pool, lock = false) {
  const result = await client.query("SELECT state FROM qc_packing_state WHERE id = 1" + (lock ? " FOR UPDATE" : ""));
  return result.rows[0].state;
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

async function simpanGabungan(masuk) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const tersimpan = await bacaState(client, true);
    const gabungan = gabungState(tersimpan, masuk);
    gabungan.revision = (Number(tersimpan.revision) || 0) + 1;
    gabungan.updatedAt = new Date().toISOString();
    const result = await client.query("UPDATE qc_packing_state SET state = $1 WHERE id = 1 RETURNING state", [gabungan]);
    await client.query("COMMIT");
    // Hash the persisted JSONB order so the next poll sees the same fingerprint.
    return result.rows[0].state;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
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
  const url = new URL(req.url || "/", "http://localhost");

  if (url.pathname === "/api/health") {
    try {
      await pool.query("SELECT 1 FROM qc_packing_state LIMIT 1");
      kirimJson(res, 200, { ok: true, app: "gudang" });
    } catch {
      kirimJson(res, 503, { ok: false, app: "gudang" });
    }
    return;
  }

  if (url.pathname === "/api/state") {
    try {
      if (req.method === "GET") {
        kirimJson(res, 200, balasan(await bacaState()));
        return;
      }
      if (req.method === "PUT") {
        const body = await bacaBody(req);
        const state = body && body.state ? body.state : body;
        if (!state || !Array.isArray(state.orang) || !Array.isArray(state.sesi)) {
          kirimJson(res, 400, { ok: false, error: "Data tidak lengkap." });
          return;
        }
        kirimJson(res, 200, balasan(await simpanGabungan(state)));
        return;
      }
      kirimJson(res, 405, { ok: false, error: "Metode tidak didukung." });
    } catch {
      kirimJson(res, 500, { ok: false, error: "Gagal menyimpan atau membaca data." });
    }
    return;
  }

  const berkas = url.pathname === "/" ? "/index.html" : url.pathname;
  if (!["/index.html", "/app.js", "/styles.css", "/uji-coba-qc-packing.html"].includes(berkas)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const penuh = path.join(__dirname, berkas);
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

const host = process.env.HOST || "127.0.0.1";
server.listen(PORT, host, () => {
  console.log(`Uji coba QC dan Packing: http://${host}:${PORT}`);
});
