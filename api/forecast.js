import { get } from "@vercel/blob";
import { normalisasiState } from "../lib/state-merge.js";
import {
  ambilDaftarDariRespons,
  hariIniWib,
  kelompokForecastTanggal,
  rapikanForecastDaftar,
  saringForecastTanggal,
} from "../lib/forecast.js";
import { forecastAtauBawaan } from "../lib/forecast-bawaan.js";

const PATHNAME = "qc-packing-uji-coba/state.json";
const SUMBER_PRINTHINK = "https://sistem.printhink.id/api?type=getpost&url=productionEntryItem/getAll&halaman=50&noHalaman=1";

function kirim(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

async function bacaForecastTersimpan() {
  try {
    const hasil = await get(PATHNAME, { access: "private", useCache: true });
    if (!hasil || hasil.statusCode !== 200 || !hasil.stream) {
      return { forecastBarangMasuk: [], forecastSyncedAt: null };
    }
    const teks = await new Response(hasil.stream).text();
    const state = normalisasiState(JSON.parse(teks));
    return {
      forecastBarangMasuk: rapikanForecastDaftar(state.forecastBarangMasuk),
      forecastSyncedAt: state.forecastSyncedAt || null,
    };
  } catch (err) {
    console.error("forecast tersimpan gagal dibaca", err && err.message ? err.message : err);
    return { forecastBarangMasuk: [], forecastSyncedAt: null };
  }
}

async function bacaForecastLive() {
  const token = process.env.PRINTHINK_API_TOKEN;
  if (!token) return null;
  const res = await fetch(SUMBER_PRINTHINK, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`printhink ${res.status}`);
  const body = await res.json();
  return rapikanForecastDaftar(ambilDaftarDariRespons(body));
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== "GET") {
    kirim(res, 405, { ok: false, error: "Metode tidak didukung." });
    return;
  }

  try {
    const url = new URL(req.url || "/api/forecast", "http://localhost");
    const semua = url.searchParams.get("semua") === "1";
    const tanggal = url.searchParams.get("tanggal") || hariIniWib();
    const tersimpan = await bacaForecastTersimpan();
    let daftar = tersimpan.forecastBarangMasuk;
    let sumber = "tersimpan";
    let forecastSyncedAt = tersimpan.forecastSyncedAt;

    if (process.env.PRINTHINK_API_TOKEN) {
      try {
        const live = await bacaForecastLive();
        if (live && live.length > 0) {
          daftar = live;
          sumber = "printhink";
          forecastSyncedAt = new Date().toISOString();
        }
      } catch (err) {
        console.error("forecast live gagal", err && err.message ? err.message : err);
      }
    }

    if (!daftar.length) {
      daftar = rapikanForecastDaftar(forecastAtauBawaan(daftar));
      sumber = "bawaan";
    }
    const tersaring = saringForecastTanggal(daftar, tanggal, semua);
    kirim(res, 200, {
      ok: true,
      sumber,
      tanggal: semua ? null : tanggal,
      semua,
      forecastSyncedAt,
      forecastBarangMasuk: tersaring,
      kelompok: kelompokForecastTanggal(semua ? daftar : tersaring),
    });
  } catch (err) {
    console.error("forecast api gagal", err && err.message ? err.message : err);
    kirim(res, 500, { ok: false, error: "Gagal membaca forecast." });
  }
}
