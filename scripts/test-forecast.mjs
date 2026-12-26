import {
  ambilUrlGambar,
  hariIniWib,
  kelompokForecastTanggal,
  rapikanForecastItem,
  saringForecastTanggal,
  tanggalMasukYmd,
} from "../lib/forecast.js";
import { FORECAST_BAWAAN, forecastAtauBawaan } from "../lib/forecast-bawaan.js";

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

const urlSpasi = ambilUrlGambar({
  fileDocumentProductionEntryItem: "1798082026532-56958b1a-WhatsApp Image 2026-12-24 at 10.12.43.jpeg",
});
assert(urlSpasi === "https://api.sistem.printhink.id/upload/fileDocumentProductionEntryItem/1798082026532-56958b1a-WhatsApp%20Image%202026-12-24%20at%2010.12.43.jpeg", "spasi pada URL gambar harus jadi %20");
const urlProduksi = rapikanForecastItem({
  noNs: "NS150314",
  fileProductionEntryItem: "https://api.sistem.printhink.id/upload/fileProductionEntryItem/contoh foto.jpeg",
});
assert(urlProduksi.imageUrl.includes("fileProductionEntryItem/contoh%20foto.jpeg"), "fileProductionEntryItem harus terbaca");
assert(rapikanForecastItem({ noNs: "NS150462", noPo: "12x14x7" }).nomorPo === "12x14x7", "nomor PO forecast harus terbaca");
assert(FORECAST_BAWAAN.length === 5, "cadangan hari ini harus 5 barang");
assert(FORECAST_BAWAAN.every((item) => item.imageUrl.includes("%20") && item.tanggalMasuk.startsWith("24 Des 2026")), "cadangan harus punya foto dan tanggal hari ini");
assert(forecastAtauBawaan([]).length === 5, "daftar kosong harus memakai cadangan");
assert(forecastAtauBawaan([{ noNs: "NS1" }]).length === 1, "daftar tersimpan tidak boleh ditimpa cadangan");
const hariIniBawaan = saringForecastTanggal(FORECAST_BAWAAN, "2026-12-24", false);
assert(hariIniBawaan.length === 5, "cadangan harus tampil pada filter hari ini");
const kebab = FORECAST_BAWAAN.find((item) => item.noNs === "NS150413");
const homie = FORECAST_BAWAAN.find((item) => item.noNs === "NS150744");
const snack = FORECAST_BAWAAN.find((item) => item.noNs === "NS151094");
assert(kebab.qtyPo === 5000 && kebab.qtyMasukGudang === 5000 && kebab.customer === "Chickaroo" && kebab.sales === "Deva Utami", "qty NS150413 belum lengkap");
assert(homie.qtyPo === 1000 && homie.produk === "LAMB-005 LUNCH BOX M - HOMIE" && homie.customer === "Ratih", "qty NS150744 belum lengkap");
assert(snack.qtyMasukGudang === 1000 && snack.customer === "Ria Awalliya" && snack.targetKirim === "Jumat, 18 Des 2026", "qty NS151094 belum lengkap");

console.log("test-forecast ok");
