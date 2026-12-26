import { gabungState, jejakMasukAda, normalisasiState, sidikState } from "../lib/state-merge.js";

function assert(kondisi, pesan) {
  if (!kondisi) throw new Error(pesan);
}

const live = normalisasiState({
  version: 1,
  updatedAt: "2026-12-23T02:53:21.925Z",
  orang: [
    { id: "orang-a", nama: "Ilham", tim: "QC", absen: true },
    { id: "orang-b", nama: "Romi", tim: "Packing", absen: true },
  ],
  sesi: [
    { id: "QC-1", tim: "QC", status: "berjalan", holds: [], nama: "Ilham" },
    { id: "Packing-1", tim: "Packing", status: "berjalan", holds: [], nama: "Romi" },
  ],
  absenTersimpan: true,
  tanggalAbsen: "2026-12-23",
});

const dariA = normalisasiState({
  ...live,
  orang: [
    ...live.orang,
    { id: "orang-c", nama: "Sari", tim: "QC", absen: false, updatedAt: "2026-12-23T03:00:00.000Z" },
  ],
  sesi: [
    ...live.sesi,
    { id: "QC-2", tim: "QC", status: "berjalan", holds: [], nama: "Sari", updatedAt: "2026-12-23T03:00:01.000Z" },
  ],
});

const dariB = normalisasiState({
  ...live,
  orang: live.orang.map((o) => (o.id === "orang-b" ? { ...o, absen: false, updatedAt: "2026-12-23T03:00:02.000Z" } : o)),
  sesi: live.sesi.map((s) => (s.id === "Packing-1"
    ? { ...s, status: "hold", updatedAt: "2026-12-23T03:00:03.000Z", holds: [{ alasan: "Istirahat" }] }
    : s)),
  absenTersimpan: false,
  absenUpdatedAt: "2026-12-23T03:00:02.000Z",
});

const setelahA = gabungState(live, dariA);
const setelahAB = gabungState(setelahA, dariB);

assert(setelahAB.orang.some((o) => o.id === "orang-c"), "staf baru dari perangkat A harus tetap ada");
assert(setelahAB.sesi.some((s) => s.id === "QC-2"), "sesi baru dari perangkat A harus tetap ada");
assert(setelahAB.orang.find((o) => o.id === "orang-b").absen === false, "absensi terbaru dari perangkat B harus dipakai");
assert(setelahAB.sesi.find((s) => s.id === "Packing-1").status === "hold", "hold dari perangkat B harus dipakai");
assert(setelahAB.sesi.find((s) => s.id === "QC-1").status === "berjalan", "sesi lama yang tidak diubah harus tetap ada");
assert(jejakMasukAda(setelahAB, dariA) && jejakMasukAda(setelahAB, dariB), "jejak kedua perangkat harus ada setelah gabung");

const selesai = gabungState(setelahAB, {
  ...setelahAB,
  sesi: setelahAB.sesi.map((s) => (s.id === "QC-1"
    ? { ...s, status: "selesai", updatedAt: "2026-12-23T03:01:00.000Z", qtyBagus: "10" }
    : s)),
});
const staleHold = gabungState(selesai, {
  ...live,
  sesi: live.sesi.map((s) => (s.id === "QC-1"
    ? { ...s, status: "hold", updatedAt: "2026-12-23T03:02:00.000Z", holds: [{ alasan: "Telat" }] }
    : s)),
});
assert(staleHold.sesi.find((s) => s.id === "QC-1").status === "selesai", "sesi selesai tidak boleh mundur ke hold");

const dihapus = gabungState(setelahAB, {
  ...setelahAB,
  orang: setelahAB.orang.filter((o) => o.id !== "orang-c"),
  deletedOrangIds: ["orang-c"],
});
assert(!dihapus.orang.some((o) => o.id === "orang-c"), "penghapusan staf harus dihormati");
const staleTambah = gabungState(dihapus, dariA);
assert(!staleTambah.orang.some((o) => o.id === "orang-c"), "staf yang sudah dihapus tidak boleh muncul lagi dari klien lama");

const reset = gabungState(dihapus, {
  version: 1,
  resetAt: "2026-12-23T04:00:00.000Z",
  orang: [{ id: "contoh-qc-1", nama: "Petugas QC 1 (Contoh)", tim: "QC", absen: false, updatedAt: "2026-12-23T04:00:00.000Z" }],
  sesi: [],
  deletedOrangIds: [],
  deletedSesiIds: [],
});
assert(reset.orang.length === 1 && reset.orang[0].id === "contoh-qc-1", "reset harus mengganti daftar staf");
assert(reset.sesi.length === 0, "reset harus mengosongkan sesi");
const setelahResetStale = gabungState(reset, live);
assert(setelahResetStale.orang.length === 1, "klien lama tidak boleh menghidupkan staf sebelum reset");
assert(setelahResetStale.sesi.length === 0, "klien lama tidak boleh menghidupkan sesi sebelum reset");

const lamaTanpaFieldBaru = gabungState(
  {
    version: 1,
    orang: [{ id: "orang-a", nama: "Ilham", tim: "QC", absen: false }],
    sesi: [{
      id: "Packing-baru",
      tim: "Packing",
      status: "selesai",
      holds: [],
      nama: "Romi",
      qtyAwal: "1000",
      qtyPo: "1000",
      qtyMasukGudang: "980",
      insheetPack: "2",
      insheetIsiPerPack: "50",
      insheetQty: "100",
      packingItems: [
        { label: "Packing 1", jumlahPack: "2", isiPerPack: "500", totalPcs: "1000", keterangan: "inshet 40 pcs" },
      ],
      qtyPacking: "1000",
      totalPcs: "1000",
      produk: "Paperbag Miwa Large",
      customer: "Chrissa",
      imageUrl: "https://api.sistem.printhink.id/upload/fileDocumentProductionEntryItem/contoh.jpeg",
      updatedAt: "2026-12-23T05:00:00.000Z",
    }],
  },
  {
    version: 1,
    orang: [{ id: "orang-a", nama: "Ilham", tim: "QC", absen: false }],
    sesi: [{
      id: "Packing-baru",
      tim: "Packing",
      status: "selesai",
      holds: [],
      nama: "Romi",
      qtyAwal: "1000",
      updatedAt: "2026-12-23T06:00:00.000Z",
    }],
  }
);
const sesiGabung = lamaTanpaFieldBaru.sesi.find((s) => s.id === "Packing-baru");
assert(sesiGabung.qtyPo === "1000", "qtyPo harus tetap ada kalau klien lama tidak mengirimnya");
assert(sesiGabung.qtyMasukGudang === "980", "qtyMasukGudang harus tetap ada kalau klien lama tidak mengirimnya");
assert(sesiGabung.insheetPack === "2" && sesiGabung.insheetIsiPerPack === "50" && sesiGabung.insheetQty === "100", "field insheet harus tetap ada kalau klien lama tidak mengirimnya");
assert(Array.isArray(sesiGabung.packingItems) && sesiGabung.packingItems[0].keterangan === "inshet 40 pcs", "packingItems harus tetap ada kalau klien lama tidak mengirimnya");
assert(sesiGabung.qtyPacking === "1000" && sesiGabung.totalPcs === "1000", "total pcs packing harus tetap ada kalau klien lama tidak mengirimnya");
assert(sesiGabung.produk === "Paperbag Miwa Large" && sesiGabung.customer === "Chrissa", "produk dan customer harus tetap ada kalau klien lama tidak mengirimnya");
assert(sesiGabung.imageUrl.includes("contoh.jpeg"), "imageUrl harus tetap ada kalau klien lama tidak mengirimnya");

const denganForecast = gabungState(
  {
    ...live,
    forecastBarangMasuk: [{ noNs: "NS148466", produk: "Paperbag Miwa Large" }],
    forecastSyncedAt: "2026-12-24T03:29:00.000Z",
  },
  {
    ...live,
    orang: live.orang,
    sesi: live.sesi,
  }
);
assert(denganForecast.forecastBarangMasuk.length === 1, "forecast lama harus tetap ada kalau klien tidak mengirimnya");
assert(denganForecast.orang.length === live.orang.length && denganForecast.sesi.length === live.sesi.length, "gabung forecast tidak boleh mengubah orang atau sesi");
const forecastBaru = gabungState(denganForecast, {
  ...denganForecast,
  forecastBarangMasuk: [{ noNs: "NS150314", produk: "Lunch box" }],
  forecastSyncedAt: "2026-12-24T04:00:00.000Z",
});
assert(forecastBaru.forecastBarangMasuk[0].noNs === "NS150314", "forecast yang lebih baru harus dipakai");
assert(forecastBaru.sesi.some((s) => s.id === "QC-1"), "pembaruan forecast tidak boleh menghapus sesi");

const denganKirim = gabungState(
  {
    ...live,
    pengiriman: [{
      id: "150413",
      noNs: "NS150413",
      requestSales: true,
      namaRequestSales: "Deva Utami",
      noSuratJalan: "SJ-001",
      updatedAt: "2026-12-26T03:00:00.000Z",
    }],
  },
  { ...live, orang: live.orang, sesi: live.sesi }
);
assert(denganKirim.pengiriman.length === 1 && denganKirim.pengiriman[0].noSuratJalan === "SJ-001", "data pengiriman lama harus tetap ada kalau klien tidak mengirimnya");
const kirimBaru = gabungState(denganKirim, {
  ...denganKirim,
  pengiriman: [{
    id: "150413",
    noNs: "NS150413",
    requestSales: true,
    noSuratJalan: "SJ-001",
    statusKirim: "terkirim",
    terkirimIso: "2026-12-26T04:00:00.000Z",
    updatedAt: "2026-12-26T04:00:00.000Z",
  }],
});
assert(kirimBaru.pengiriman[0].statusKirim === "terkirim", "status terkirim yang lebih baru harus dipakai");
const kirimKontak = normalisasiState({
  pengiriman: [{
    id: "150413",
    noNs: "NS150413",
    requestSales: true,
    penerima: "Dina",
    noHp1: "081382777211",
    kontak2: "",
    alamatKirim: "Jakarta",
    catatanAlamat: "Titip satpam",
    sjIso: "2026-12-26T06:10:52.000Z",
  }],
});
assert(kirimKontak.pengiriman[0].kontak1 === "Dina" && kirimKontak.pengiriman[0].noHp1 === "081382777211", "kontak pengiriman harus tersimpan");
assert(kirimKontak.pengiriman[0].catatanAlamat === "Titip satpam" && kirimKontak.pengiriman[0].sjIso === "2026-12-26T06:10:52.000Z", "catatan alamat dan jam SJ harus tersimpan");
assert(kirimKontak.pengiriman[0].statusSj === "perlu", "request Sales tanpa SJ harus berstatus perlu terbit");
const sjTerbit = normalisasiState({
  pengiriman: [{
    id: "150413",
    noNs: "NS150413",
    requestSales: true,
    noSuratJalan: "SJ-001",
    statusKirim: "siap",
  }],
});
assert(sjTerbit.pengiriman[0].statusSj === "terbit", "SJ yang sudah terbit harus berstatus terbit");
const kirimAnggaran = normalisasiState({
  pengiriman: [{
    id: "150413",
    noNs: "NS150413",
    requestSales: true,
    anggaranPacking: "47.000",
    anggaranKirim: 150000,
    realisasiOngkir: "25000",
  }],
});
assert(kirimAnggaran.pengiriman[0].anggaranPacking === 47000, "anggaran packing harus dibaca sebagai angka Rupiah");
assert(kirimAnggaran.pengiriman[0].anggaranKirim === 150000 && kirimAnggaran.pengiriman[0].realisasiOngkir === 25000, "anggaran kirim dan realisasi ongkir harus tersimpan");

const sidik1 = sidikState(live);
const sidik2 = sidikState({ ...live, revision: 9, updatedAt: "2026-12-23T09:00:00.000Z" });
assert(sidik1 === sidik2, "sidik tidak boleh bergantung pada revision atau jam server");

console.log("test-merge ok");
