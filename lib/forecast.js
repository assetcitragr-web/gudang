const BULAN = {
  Jan: 1, Feb: 2, Mar: 3, Apr: 4, Mei: 5, May: 5, Jun: 6,
  Jul: 7, Agu: 8, Aug: 8, Sep: 9, Okt: 10, Oct: 10, Nov: 11, Des: 12, Dec: 12,
};

export function hariIniWib(nilai) {
  const dasar = nilai ? new Date(nilai) : new Date();
  if (Number.isNaN(dasar.getTime())) return "";
  const wib = new Date(dasar.getTime() + 7 * 60 * 60 * 1000);
  return `${wib.getUTCFullYear()}-${String(wib.getUTCMonth() + 1).padStart(2, "0")}-${String(wib.getUTCDate()).padStart(2, "0")}`;
}

export function tanggalMasukYmd(teks) {
  const mentah = String(teks || "").trim();
  const iso = mentah.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/);
  if (iso && !/[A-Za-z]/.test(mentah.slice(0, 10))) {
    const waktu = Date.parse(mentah);
    if (!Number.isNaN(waktu) && /T/.test(mentah)) return hariIniWib(waktu);
    return `${iso[1]}-${iso[2]}-${iso[3]}`;
  }
  const cocok = mentah.match(/(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})/);
  if (!cocok) return "";
  const bulan = BULAN[cocok[2][0].toUpperCase() + cocok[2].slice(1).toLowerCase()];
  if (!bulan) return "";
  return `${cocok[3]}-${String(bulan).padStart(2, "0")}-${String(cocok[1]).padStart(2, "0")}`;
}

const DASAR_UNGGAH = "https://api.sistem.printhink.id/upload/";

function teksGambar(nilai) {
  if (nilai == null) return "";
  if (typeof nilai === "string" || typeof nilai === "number") return String(nilai).trim();
  if (Array.isArray(nilai)) {
    for (const bagian of nilai) {
      const teks = teksGambar(bagian);
      if (teks) return teks;
    }
    return "";
  }
  if (typeof nilai === "object") {
    return teksGambar(
      nilai.url || nilai.path || nilai.file || nilai.filename || nilai.namaFile
      || nilai.fileDocumentProductionEntryItem || nilai.fileProductionEntryItem
      || nilai.src
    );
  }
  return "";
}

export function rapikanUrlGambar(nilai) {
  let teks = teksGambar(nilai);
  if (!teks) return "";
  teks = teks.replace(/\\/g, "/").trim();
  if (/^https?:\/\//i.test(teks)) return teks.replace(/ /g, "%20");
  teks = teks.replace(/^\/+/, "");
  if (teks.startsWith("upload/")) teks = teks.slice("upload/".length);
  if (!teks.includes("/")) teks = `fileDocumentProductionEntryItem/${teks}`;
  return `${DASAR_UNGGAH}${teks}`.replace(/ /g, "%20");
}

export function ambilUrlGambar(item) {
  if (!item || typeof item !== "object") return "";
  const kandidat = [
    item.imageUrl,
    item.fileDocumentProductionEntryItem,
    item.file_document_production_entry_item,
    item.fileProductionEntryItem,
    item.file_production_entry_item,
    item.foto,
    item.gambar,
    item.image,
    item.dokumen,
    item.documents,
    item.detail && item.detail.fileDocumentProductionEntryItem,
    item.detail && item.detail.fileProductionEntryItem,
    item.productionEntryItem && item.productionEntryItem.fileDocumentProductionEntryItem,
    item.productionEntryItem && item.productionEntryItem.fileProductionEntryItem,
  ];
  for (const nilai of kandidat) {
    const url = rapikanUrlGambar(nilai);
    if (url) return url;
  }
  return "";
}

export function rapikanNoNs(nilai) {
  const rapat = String(nilai || "").trim().toUpperCase().replace(/[\s-]+/g, "");
  if (!rapat) return "";
  if (/^\d+$/.test(rapat)) return `NS${rapat}`;
  return rapat;
}

export function nsKunci(nilai) {
  return rapikanNoNs(nilai).replace(/^NS/, "");
}

export function rapikanForecastItem(item) {
  if (!item || typeof item !== "object") return null;
  const noNs = rapikanNoNs(item.noNs || item.ns || item.no_ns || item.noNS || "");
  if (!noNs) return null;
  const qtyPoMentah = item.qtyPo ?? item.qty_po ?? item.qty ?? item.qtyPO;
  const qtyMasukMentah = item.qtyMasukGudang ?? item.qtyMasuk ?? item.qty_masuk ?? item.qtyMasukGudang;
  const qtyPo = qtyPoMentah === "" || qtyPoMentah == null ? 0 : Number(qtyPoMentah);
  const qtyMasuk = qtyMasukMentah === "" || qtyMasukMentah == null ? qtyPo : Number(qtyMasukMentah);
  return {
    noNs,
    produk: String(item.produk || item.namaProduk || item.nama_produk || item.namaCetakan || item.nama_cetakan || "").trim(),
    customer: String(item.customer || item.namaCustomer || item.nama_customer || "").trim(),
    sales: String(item.sales || item.namaSales || item.nama_sales || "").trim(),
    qtyPo: Number.isFinite(qtyPo) ? qtyPo : 0,
    qtyMasukGudang: Number.isFinite(qtyMasuk) ? qtyMasuk : 0,
    tanggalMasuk: String(item.tanggalMasuk || item.tanggal_masuk || item.createdAt || "").trim(),
    targetKirim: String(item.targetKirim || item.target_kirim || item.deadline || "").trim(),
    posisiBarang: String(item.posisiBarang || item.posisi_barang || item.posisi || "").trim(),
    penerima: String(item.penerima || "").trim(),
    nomorPo: String(item.nomorPo || item.noPo || item.nomor_po || item.no_po || item.po || item.nomorPO || "").trim(),
    statusPrinthink: String(item.statusPrinthink || item.status || "").trim(),
    imageUrl: ambilUrlGambar(item),
  };
}

export function rapikanForecastDaftar(daftar) {
  if (!Array.isArray(daftar)) return [];
  return daftar.map(rapikanForecastItem).filter(Boolean);
}

export function saringForecastTanggal(daftar, tanggal, semua) {
  const items = rapikanForecastDaftar(daftar);
  if (semua) return items;
  const hari = tanggal || hariIniWib();
  return items.filter((item) => tanggalMasukYmd(item.tanggalMasuk) === hari);
}

export function kelompokForecastTanggal(daftar) {
  const kelompok = {};
  for (const item of rapikanForecastDaftar(daftar)) {
    const hari = tanggalMasukYmd(item.tanggalMasuk) || "tanpa-tanggal";
    if (!kelompok[hari]) kelompok[hari] = [];
    kelompok[hari].push(item);
  }
  return kelompok;
}

export function ambilDaftarDariRespons(body) {
  if (Array.isArray(body)) return body;
  if (!body || typeof body !== "object") return [];
  for (const kunci of ["data", "items", "result", "rows", "forecastBarangMasuk"]) {
    if (Array.isArray(body[kunci])) return body[kunci];
    if (body[kunci] && Array.isArray(body[kunci].data)) return body[kunci].data;
  }
  return [];
}
