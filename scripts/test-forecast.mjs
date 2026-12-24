import {
  hariIniWib,
  kelompokForecastTanggal,
  saringForecastTanggal,
  tanggalMasukYmd,
} from "../lib/forecast.js";

function assert(kondisi, pesan) {
  if (!kondisi) throw new Error(pesan);
}

const daftar = [
  { noNs: "NS148466", produk: "Paperbag", customer: "Chrissa", qtyPo: 500, qtyMasukGudang: 500, tanggalMasuk: "24 Des 2026 10:11" },
  { noNs: "NS150314", produk: "Lunch box", customer: "Rachmat", qtyPo: 40000, qtyMasukGudang: 40000, tanggalMasuk: "24 Des 2026 10:08" },
  { noNs: "NS150571", produk: "Sushi", customer: "Munawir", qtyPo: 1000, qtyMasukGudang: 1000, tanggalMasuk: "23 Des 2026 18:00" },
  { noNs: "NSISO", produk: "ISO", customer: "A", qtyPo: 1, qtyMasukGudang: 1, tanggalMasuk: "2026-12-24T03:11:00.000Z" },
];

assert(tanggalMasukYmd("24 Des 2026 10:11") === "2026-12-24", "tanggal Indonesia tidak terbaca");
assert(tanggalMasukYmd("23 Dec 2026 18:00") === "2026-12-23", "singkatan bulan Inggris tidak terbaca");
assert(tanggalMasukYmd("2026-12-24") === "2026-12-24", "tanggal ISO tanpa jam tidak terbaca");
assert(tanggalMasukYmd("2026-12-24T03:11:00.000Z") === "2026-12-24", "waktu UTC harus jadi tanggal WIB");
assert(hariIniWib("2026-12-23T17:30:00.000Z") === "2026-12-24", "pergeseran WIB salah");

const hariIni = saringForecastTanggal(daftar, "2026-12-24", false);
assert(hariIni.length === 3 && hariIni.every((item) => tanggalMasukYmd(item.tanggalMasuk) === "2026-12-24"), "saringan hari ini salah");
const kemarin = saringForecastTanggal(daftar, "2026-12-23", false);
assert(kemarin.length === 1 && kemarin[0].noNs === "NS150571", "saringan kemarin salah");
const semua = saringForecastTanggal(daftar, "2026-12-24", true);
assert(semua.length === 4, "saringan semua harus tetap lengkap");
const kelompok = kelompokForecastTanggal(daftar);
assert(kelompok["2026-12-24"].length === 3 && kelompok["2026-12-23"].length === 1, "pengelompokan tanggal salah");
const defaultHariIni = saringForecastTanggal(daftar, "", false);
assert(defaultHariIni.every((item) => tanggalMasukYmd(item.tanggalMasuk) === hariIniWib()), "default kosong harus hari ini WIB");

console.log("test-forecast ok");
