import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PORT = 4188;
const STATE_FILE = path.join(os.tmpdir(), `qc-sync-test-${Date.now()}.json`);
const BASE = `http://127.0.0.1:${PORT}`;

function assert(kondisi, pesan) {
  if (!kondisi) throw new Error(pesan);
}

async function tungguSiap() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch(`${BASE}/api/state`, { cache: "no-store" });
      if (res.ok) return;
    } catch {
      /* server belum siap */
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("server lokal tidak siap");
}

async function ambil() {
  const res = await fetch(`${BASE}/api/state`, { cache: "no-store" });
  assert(res.ok, "GET gagal");
  assert(res.headers.get("cache-control") === "no-store", "Cache-Control harus no-store");
  return res.json();
}

async function kirim(state) {
  const res = await fetch(`${BASE}/api/state`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ state }),
  });
  assert(res.ok, "PUT gagal");
  assert(res.headers.get("cache-control") === "no-store", "PUT Cache-Control harus no-store");
  return res.json();
}

const awal = {
  version: 1,
  orang: [
    { id: "orang-a", nama: "Ilham", tim: "QC", absen: true },
    { id: "orang-b", nama: "Romi", tim: "Packing", absen: true },
  ],
  sesi: [
    { id: "QC-1", tim: "QC", status: "berjalan", holds: [], nama: "Ilham", ns: "111" },
  ],
  absenTersimpan: true,
  tanggalAbsen: "2026-12-23",
};
fs.writeFileSync(STATE_FILE, JSON.stringify(awal, null, 2));

const anak = spawn(process.execPath, ["server.mjs"], {
  cwd: path.dirname(new URL(".", import.meta.url).pathname) === "/" ? process.cwd() : process.cwd(),
  env: { ...process.env, PORT: String(PORT), STATE_FILE },
  stdio: ["ignore", "pipe", "pipe"],
});

try {
  await tungguSiap();
  const sebelum = await ambil();
  assert(sebelum.state.orang.length === 2, "data awal lokal harus terbaca");
  assert(!sebelum.state.revision, "data lama tanpa revision tetap boleh dibaca");

  const klienA = {
    ...sebelum.state,
    orang: [
      ...sebelum.state.orang,
      { id: "orang-c", nama: "Sari", tim: "QC", absen: false, updatedAt: "2026-12-23T03:10:00.000Z" },
    ],
    sesi: [
      ...sebelum.state.sesi,
      { id: "QC-2", tim: "QC", status: "berjalan", holds: [], nama: "Sari", ns: "222", updatedAt: "2026-12-23T03:10:01.000Z" },
    ],
  };
  const klienB = {
    ...sebelum.state,
    sesi: sebelum.state.sesi.map((s) => (s.id === "QC-1"
      ? { ...s, status: "hold", updatedAt: "2026-12-23T03:10:02.000Z", holds: [{ alasan: "Istirahat", mulai: "10.10" }] }
      : s)),
  };

  const [hasilA, hasilB] = await Promise.all([kirim(klienA), kirim(klienB)]);
  assert(hasilA.revision >= 1 && hasilB.revision >= 1, "revision harus naik");

  const sesudah = await ambil();
  const idsOrang = sesudah.state.orang.map((o) => o.id).sort();
  const idsSesi = sesudah.state.sesi.map((s) => s.id).sort();
  assert(idsOrang.join(",") === "orang-a,orang-b,orang-c", `staf gabungan salah: ${idsOrang}`);
  assert(idsSesi.join(",") === "QC-1,QC-2", `sesi gabungan salah: ${idsSesi}`);
  assert(sesudah.state.sesi.find((s) => s.id === "QC-1").status === "hold", "hold perangkat B hilang");
  assert(sesudah.revision === sesudah.state.revision, "revision balasan harus sama dengan state");
  assert(sesudah.sidik, "sidik harus ada");

  const langsung = await ambil();
  assert(langsung.sidik === sesudah.sidik, "GET setelah PUT harus mengembalikan data baru");
  assert(langsung.state.orang.some((o) => o.id === "orang-c"), "GET langsung harus melihat staf baru");

  const putLagi = await kirim(langsung.state);
  const getLagi = await ambil();
  assert(getLagi.state.orang.length === 3 && getLagi.state.sesi.length === 2, "PUT ulang tidak boleh menghapus data");
  assert(getLagi.revision > langsung.revision, "setiap tulis menaikkan revision");
  assert(putLagi.state.sesi.find((s) => s.id === "QC-1").status === "hold", "PUT ulang harus menjaga hold");

  console.log("test-sync-local ok", { revision: getLagi.revision, orang: getLagi.state.orang.length, sesi: getLagi.state.sesi.length });
} finally {
  anak.kill("SIGTERM");
  fs.rmSync(STATE_FILE, { force: true });
}
