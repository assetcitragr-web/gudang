import { get, put } from "@vercel/blob";
import { gabungState, jejakMasukAda, normalisasiState, sidikState } from "../lib/state-merge.js";

const PATHNAME = "qc-packing-uji-coba/state.json";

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

function tokenAda() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

async function bacaState(segar) {
  try {
    const hasil = await get(PATHNAME, { access: "private", useCache: segar ? false : true });
    if (!hasil || hasil.statusCode !== 200 || !hasil.stream) return keadaanAwal();
    const teks = await new Response(hasil.stream).text();
    const data = JSON.parse(teks);
    if (!data || !Array.isArray(data.orang) || !Array.isArray(data.sesi)) return keadaanAwal();
    return normalisasiState(data);
  } catch (err) {
    const pesan = String(err && err.message ? err.message : err);
    if (/not found|BlobNotFoundError|404/i.test(pesan)) return keadaanAwal();
    throw err;
  }
}

async function tulisState(state) {
  await put(PATHNAME, JSON.stringify(state), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

function kirim(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function balasan(state) {
  const normal = normalisasiState(state);
  return { ok: true, shared: true, revision: normal.revision, sidik: sidikState(normal), state: normal };
}

async function bacaBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const teks = Buffer.concat(chunks).join("utf8");
  return teks ? JSON.parse(teks) : {};
}

async function simpanGabungan(masuk) {
  let terakhir = null;
  for (let percobaan = 0; percobaan < 5; percobaan += 1) {
    const tersimpan = await bacaState(true);
    const gabungan = gabungState(tersimpan, masuk);
    gabungan.revision = (Number(tersimpan.revision) || 0) + 1;
    gabungan.updatedAt = new Date().toISOString();
    await tulisState(gabungan);
    terakhir = await bacaState(true);
    if (Number(terakhir.revision) === Number(gabungan.revision) && jejakMasukAda(terakhir, masuk)) {
      return terakhir;
    }
  }
  return terakhir || (await bacaState());
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (!tokenAda()) {
    kirim(res, 503, { ok: false, shared: false, error: "Penyimpanan bersama belum siap." });
    return;
  }

  try {
    if (req.method === "GET") {
      const url = new URL(req.url || "/api/state", "http://localhost");
      const state = await bacaState(url.searchParams.get("segar") === "1");
      kirim(res, 200, balasan(state));
      return;
    }

    if (req.method === "PUT") {
      const body = await bacaBody(req);
      const state = body && body.state ? body.state : body;
      if (!state || !Array.isArray(state.orang) || !Array.isArray(state.sesi)) {
        kirim(res, 400, { ok: false, error: "Data tidak lengkap." });
        return;
      }
      const tersimpan = await simpanGabungan(state);
      kirim(res, 200, balasan(tersimpan));
      return;
    }

    kirim(res, 405, { ok: false, error: "Metode tidak didukung." });
  } catch (err) {
    console.error("state api gagal", err && err.message ? err.message : err);
    kirim(res, 500, { ok: false, shared: true, error: "Gagal menyimpan atau membaca data." });
  }
}
