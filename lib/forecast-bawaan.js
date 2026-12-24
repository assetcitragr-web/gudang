// Cadangan tampilan saat daftar Barang Masuk tersimpan kosong atau penyimpanan bersama belum tersambung.
// Hanya berisi barang masuk 24 Des 2026 yang No NS dan URL fotonya sudah dicek.
// Dua barang pertama memakai rincian yang sebelumnya tampil di daftar forecast aplikasi ini.
// Tiga barang berikutnya hanya membawa No NS, foto, dan nama yang terbaca dari dokumen/foto NS.
// Daftar 25 barang dari permintaan awal tidak tersedia di sesi ini, jadi tidak diisi dengan data karangan.
export const FORECAST_BAWAAN = [
  {
    noNs: "NS148466",
    produk: "Paperbag Miwa Large",
    customer: "Chrissa",
    sales: "",
    qtyPo: 500,
    qtyMasukGudang: 500,
    tanggalMasuk: "24 Des 2026 10:11",
    targetKirim: "",
    posisiBarang: "Gudang Ketapang",
    imageUrl: "https://api.sistem.printhink.id/upload/fileDocumentProductionEntryItem/1798082026532-56958b1a-WhatsApp%20Image%202026-12-24%20at%2010.12.43.jpeg",
  },
  {
    noNs: "NS150314",
    produk: "LAMB-006 LUNCH BOX L",
    customer: "Rachmat",
    sales: "",
    qtyPo: 40000,
    qtyMasukGudang: 40000,
    tanggalMasuk: "24 Des 2026 10:08",
    targetKirim: "",
    posisiBarang: "PALLET GUDANG",
    imageUrl: "https://api.sistem.printhink.id/upload/fileDocumentProductionEntryItem/1798081764877-5bf32b7d-WhatsApp%20Image%202026-12-24%20at%2009.28.37.jpeg",
  },
  {
    noNs: "NS150413",
    produk: "Kebab Packaging Custom P27 L8 T4 cm - chick-a-roo",
    customer: "",
    sales: "",
    qtyPo: 0,
    qtyMasukGudang: 0,
    tanggalMasuk: "24 Des 2026",
    targetKirim: "",
    posisiBarang: "",
    imageUrl: "https://api.sistem.printhink.id/upload/fileDocumentProductionEntryItem/1798080435991-347347c7-WhatsApp%20Image%202026-12-24%20at%2009.27.48.jpeg",
  },
  {
    noNs: "NS150744",
    produk: "PRICELIST",
    customer: "HOMIE",
    sales: "",
    qtyPo: 0,
    qtyMasukGudang: 0,
    tanggalMasuk: "24 Des 2026",
    targetKirim: "",
    posisiBarang: "",
    imageUrl: "https://api.sistem.printhink.id/upload/fileDocumentProductionEntryItem/1798080378057-d6157b5b-WhatsApp%20Image%202026-12-24%20at%2009.26.45.jpeg",
  },
  {
    noNs: "NS151094",
    produk: "PRICELIST",
    customer: "enin bakehouse",
    sales: "",
    qtyPo: 0,
    qtyMasukGudang: 0,
    tanggalMasuk: "24 Des 2026",
    targetKirim: "",
    posisiBarang: "",
    imageUrl: "https://api.sistem.printhink.id/upload/fileDocumentProductionEntryItem/1798079648877-4b1a57e8-WhatsApp%20Image%202026-12-24%20at%2009.26.06%20(1).jpeg",
  },
];

export function forecastAtauBawaan(daftar) {
  return Array.isArray(daftar) && daftar.length > 0 ? daftar : FORECAST_BAWAAN;
}
