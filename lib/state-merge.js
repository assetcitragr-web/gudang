function daftarId(nilai) {
  if (!Array.isArray(nilai)) return [];
  return Array.from(new Set(nilai.map((id) => String(id || "").trim()).filter(Boolean)));
}

function waktu(nilai) {
  const ms = Date.parse(nilai || "");
  return Number.isNaN(ms) ? 0 : ms;
}

function salin(nilai) {
  return JSON.parse(JSON.stringify(nilai));
}

export function keadaanKosong() {
  return {
    version: 1,
    revision: 0,
    updatedAt: null,
    resetAt: null,
    deletedOrangIds: [],
    deletedSesiIds: [],
    orang: [],
    sesi: [],
    absenTersimpan: false,
    tanggalAbsen: null,
    absenUpdatedAt: null,
    forecastBarangMasuk: [],
    forecastSyncedAt: null,
    pengiriman: [],
  };
}

function angkaAnggaran(nilai) {
  if (nilai == null || nilai === "") return 0;
  if (typeof nilai === "number") return Number.isFinite(nilai) ? Math.max(0, Math.round(nilai)) : 0;
  const teks = String(nilai).trim();
  if (!teks) return 0;
  const bersih = teks.replace(/[^\d,-]/g, "").replace(/\./g, "").replace(",", ".");
  const angka = Number(bersih);
  return Number.isFinite(angka) ? Math.max(0, Math.round(angka)) : 0;
}

function statusSuratJalan(item) {
  if (!item || !item.requestSales) return "";
  const adaSj = Boolean(String(item.noSuratJalan || "").trim());
  if (adaSj && item.statusKirim === "terkirim") return "terkirim";
  if (adaSj) return "terbit";
  return "perlu";
}

function rapikanPengiriman(daftar) {
  if (!Array.isArray(daftar)) return null;
  return daftar.map((item) => {
    if (!item || typeof item !== "object") return null;
    const noNs = String(item.noNs || item.ns || "").trim();
    const id = String(item.id || noNs).trim();
    if (!id || !noNs) return null;
    return {
      id,
      noNs,
      requestSales: Boolean(item.requestSales),
      namaRequestSales: String(item.namaRequestSales || "").trim(),
      noSuratJalan: String(item.noSuratJalan || "").trim(),
      penerima: String(item.penerima || item.kontak1 || "").trim(),
      kontak1: String(item.kontak1 || item.penerima || "").trim(),
      noHp1: String(item.noHp1 || "").trim(),
      kontak2: String(item.kontak2 || "").trim(),
      noHp2: String(item.noHp2 || "").trim(),
      alamatKirim: String(item.alamatKirim || "").trim(),
      catatanAlamat: String(item.catatanAlamat || "").trim(),
      anggaranPacking: angkaAnggaran(item.anggaranPacking),
      anggaranKirim: angkaAnggaran(item.anggaranKirim),
      realisasiOngkir: angkaAnggaran(item.realisasiOngkir),
      sjIso: item.sjIso || "",
      statusSj: statusSuratJalan(item),
      statusKirim: item.statusKirim === "terkirim" ? "terkirim" : (item.statusKirim === "siap" ? "siap" : ""),
      requestIso: item.requestIso || "",
      siapIso: item.siapIso || "",
      terkirimIso: item.terkirimIso || "",
      updatedAt: item.updatedAt || null,
      sumber: String(item.sumber || "manual").trim() || "manual",
    };
  }).filter(Boolean);
}

export function normalisasiState(state) {
  const sumber = state && typeof state === "object" ? state : {};
  return {
    version: 1,
    revision: Number(sumber.revision) || 0,
    updatedAt: sumber.updatedAt || null,
    resetAt: sumber.resetAt || null,
    deletedOrangIds: daftarId(sumber.deletedOrangIds),
    deletedSesiIds: daftarId(sumber.deletedSesiIds),
    orang: Array.isArray(sumber.orang) ? salin(sumber.orang) : [],
    sesi: Array.isArray(sumber.sesi) ? salin(sumber.sesi) : [],
    absenTersimpan: Boolean(sumber.absenTersimpan),
    tanggalAbsen: sumber.tanggalAbsen || null,
    absenUpdatedAt: sumber.absenUpdatedAt || null,
    forecastBarangMasuk: Array.isArray(sumber.forecastBarangMasuk) ? salin(sumber.forecastBarangMasuk) : [],
    forecastSyncedAt: sumber.forecastSyncedAt || null,
    pengiriman: rapikanPengiriman(sumber.pengiriman),
  };
}

function pengirimanLebihBaru(calon, sekarang) {
  return waktu(calon && calon.updatedAt) > waktu(sekarang && sekarang.updatedAt);
}

function gabungPengiriman(tersimpan, masuk, resetAt) {
  if (masuk == null) return Array.isArray(tersimpan) ? salin(tersimpan) : [];
  if (tersimpan == null) return salin(masuk);
  return gabungDaftar(tersimpan, masuk, pengirimanLebihBaru, new Set(), resetAt);
}

function pilihForecast(tersimpan, masuk) {
  const waktuMasuk = waktu(masuk && masuk.forecastSyncedAt);
  const waktuSimpan = waktu(tersimpan && tersimpan.forecastSyncedAt);
  const masukAda = Array.isArray(masuk && masuk.forecastBarangMasuk) && masuk.forecastBarangMasuk.length > 0;
  const simpanAda = Array.isArray(tersimpan && tersimpan.forecastBarangMasuk) && tersimpan.forecastBarangMasuk.length > 0;
  if (masukAda && (!simpanAda || waktuMasuk >= waktuSimpan)) {
    return {
      forecastBarangMasuk: salin(masuk.forecastBarangMasuk),
      forecastSyncedAt: masuk.forecastSyncedAt || tersimpan.forecastSyncedAt || null,
    };
  }
  if (simpanAda) {
    return {
      forecastBarangMasuk: salin(tersimpan.forecastBarangMasuk),
      forecastSyncedAt: tersimpan.forecastSyncedAt || null,
    };
  }
  return {
    forecastBarangMasuk: masukAda ? salin(masuk.forecastBarangMasuk) : [],
    forecastSyncedAt: (masuk && masuk.forecastSyncedAt) || (tersimpan && tersimpan.forecastSyncedAt) || null,
  };
}

function peringkatSesi(sesi) {
  if (!sesi) return 0;
  if (sesi.status === "selesai") return 3;
  if (sesi.status === "hold") return 2;
  if (sesi.status === "berjalan") return 1;
  return 0;
}

function sesiLebihBaru(calon, sekarang) {
  const peringkatCalon = peringkatSesi(calon);
  const peringkatSekarang = peringkatSesi(sekarang);
  if (peringkatCalon !== peringkatSekarang) return peringkatCalon > peringkatSekarang;
  const waktuCalon = waktu(calon && calon.updatedAt);
  const waktuSekarang = waktu(sekarang && sekarang.updatedAt);
  if (waktuCalon !== waktuSekarang) return waktuCalon > waktuSekarang;
  const holdCalon = Array.isArray(calon && calon.holds) ? calon.holds.length : 0;
  const holdSekarang = Array.isArray(sekarang && sekarang.holds) ? sekarang.holds.length : 0;
  if (holdCalon !== holdSekarang) return holdCalon > holdSekarang;
  return false;
}

function orangLebihBaru(calon, sekarang) {
  const waktuCalon = waktu(calon && calon.updatedAt);
  const waktuSekarang = waktu(sekarang && sekarang.updatedAt);
  if (waktuCalon !== waktuSekarang) return waktuCalon > waktuSekarang;
  return false;
}

const FIELD_SESI_BARU = ["qtyAwal", "qtyPo", "qtyMasukGudang", "insheetPack", "insheetIsiPerPack", "insheetQty", "packingItems", "qtyPacking", "totalPcs", "produk", "customer", "imageUrl"];

function adaIsi(nilai) {
  if (Array.isArray(nilai)) return nilai.length > 0;
  return nilai !== undefined && nilai !== null && String(nilai).trim() !== "";
}

function lengkapiSesi(pilih, lain) {
  if (!pilih) return pilih;
  const hasil = { ...pilih };
  for (const kunci of FIELD_SESI_BARU) {
    if (!adaIsi(hasil[kunci]) && lain && adaIsi(lain[kunci])) hasil[kunci] = lain[kunci];
  }
  return hasil;
}

function pertahankanFieldSesi(hasil, sumberA, sumberB) {
  const petaA = new Map((sumberA || []).filter((s) => s && s.id).map((s) => [s.id, s]));
  const petaB = new Map((sumberB || []).filter((s) => s && s.id).map((s) => [s.id, s]));
  return hasil.map((sesi) => lengkapiSesi(lengkapiSesi(sesi, petaA.get(sesi.id)), petaB.get(sesi.id)));
}

function setelahReset(item, resetAt) {
  if (!resetAt) return true;
  return waktu(item && item.updatedAt) > waktu(resetAt);
}

function gabungDaftar(tersimpan, masuk, pilihLebihBaru, dihapus, resetAt) {
  const hasil = new Map();
  for (const item of tersimpan) {
    if (!item || !item.id || dihapus.has(item.id)) continue;
    hasil.set(item.id, item);
  }
  for (const item of masuk) {
    if (!item || !item.id || dihapus.has(item.id)) continue;
    if (!hasil.has(item.id)) {
      if (setelahReset(item, resetAt) || !resetAt) hasil.set(item.id, item);
      continue;
    }
    if (pilihLebihBaru(item, hasil.get(item.id))) hasil.set(item.id, item);
  }
  return Array.from(hasil.values());
}

export function gabungState(tersimpanMentah, masukMentah) {
  const tersimpan = normalisasiState(tersimpanMentah);
  const masuk = normalisasiState(masukMentah);
  const resetMasukLebihBaru = waktu(masuk.resetAt) > waktu(tersimpan.resetAt);

  if (resetMasukLebihBaru) {
    const dasar = normalisasiState(masuk);
    const deletedOrangIds = daftarId(masuk.deletedOrangIds);
    const deletedSesiIds = daftarId(masuk.deletedSesiIds);
    const orangLanjut = (tersimpan.orang || []).filter((o) => setelahReset(o, masuk.resetAt));
    const sesiLanjut = (tersimpan.sesi || []).filter((s) => setelahReset(s, masuk.resetAt));
    dasar.orang = gabungDaftar(dasar.orang, orangLanjut, orangLebihBaru, new Set(deletedOrangIds), null);
    dasar.sesi = pertahankanFieldSesi(
      gabungDaftar(dasar.sesi, sesiLanjut, sesiLebihBaru, new Set(deletedSesiIds), null),
      dasar.sesi,
      sesiLanjut
    );
    dasar.deletedOrangIds = deletedOrangIds;
    dasar.deletedSesiIds = deletedSesiIds;
    dasar.resetAt = masuk.resetAt;
    const forecastReset = pilihForecast(tersimpan, masuk);
    dasar.forecastBarangMasuk = forecastReset.forecastBarangMasuk;
    dasar.forecastSyncedAt = forecastReset.forecastSyncedAt;
    dasar.pengiriman = gabungPengiriman(
      (tersimpan.pengiriman || []).filter((item) => setelahReset(item, masuk.resetAt)),
      masuk.pengiriman,
      masuk.resetAt
    );
    return dasar;
  }

  const deletedOrangIds = daftarId([...(tersimpan.deletedOrangIds || []), ...(masuk.deletedOrangIds || [])]);
  const deletedSesiIds = daftarId([...(tersimpan.deletedSesiIds || []), ...(masuk.deletedSesiIds || [])]);
  const resetAt = tersimpan.resetAt || null;
  const masukOrang = resetAt
    ? masuk.orang.filter((o) => setelahReset(o, resetAt) || tersimpan.orang.some((x) => x.id === o.id))
    : masuk.orang;
  const masukSesi = resetAt
    ? masuk.sesi.filter((s) => setelahReset(s, resetAt) || tersimpan.sesi.some((x) => x.id === s.id))
    : masuk.sesi;

  const absenDariMasuk = waktu(masuk.absenUpdatedAt) > waktu(tersimpan.absenUpdatedAt)
    || (!tersimpan.absenUpdatedAt && masuk.absenTersimpan && !tersimpan.absenTersimpan);

  return {
    version: 1,
    revision: tersimpan.revision,
    updatedAt: tersimpan.updatedAt,
    resetAt,
    deletedOrangIds,
    deletedSesiIds,
    orang: gabungDaftar(tersimpan.orang, masukOrang, orangLebihBaru, new Set(deletedOrangIds), resetAt),
    sesi: pertahankanFieldSesi(
      gabungDaftar(tersimpan.sesi, masukSesi, sesiLebihBaru, new Set(deletedSesiIds), resetAt),
      tersimpan.sesi,
      masukSesi
    ),
    absenTersimpan: absenDariMasuk ? masuk.absenTersimpan : tersimpan.absenTersimpan,
    tanggalAbsen: absenDariMasuk ? masuk.tanggalAbsen : tersimpan.tanggalAbsen,
    absenUpdatedAt: absenDariMasuk ? (masuk.absenUpdatedAt || tersimpan.absenUpdatedAt) : tersimpan.absenUpdatedAt,
    ...pilihForecast(tersimpan, masuk),
    pengiriman: gabungPengiriman(tersimpan.pengiriman, masuk.pengiriman, resetAt),
  };
}

export function sidikState(state) {
  const normal = normalisasiState(state);
  const teks = JSON.stringify({
    resetAt: normal.resetAt,
    deletedOrangIds: normal.deletedOrangIds,
    deletedSesiIds: normal.deletedSesiIds,
    orang: normal.orang,
    sesi: normal.sesi,
    absenTersimpan: normal.absenTersimpan,
    tanggalAbsen: normal.tanggalAbsen,
    absenUpdatedAt: normal.absenUpdatedAt,
    forecastBarangMasuk: normal.forecastBarangMasuk,
    forecastSyncedAt: normal.forecastSyncedAt,
    pengiriman: normal.pengiriman || [],
  });
  let hash = 2166136261;
  for (let i = 0; i < teks.length; i += 1) {
    hash ^= teks.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

export function jejakMasukAda(tersimpanMentah, masukMentah) {
  const tersimpan = normalisasiState(tersimpanMentah);
  const masuk = normalisasiState(masukMentah);
  if (waktu(masuk.resetAt) > waktu(tersimpan.resetAt) && tersimpan.resetAt !== masuk.resetAt) return false;
  const orangIds = new Set(tersimpan.orang.map((o) => o && o.id).filter(Boolean));
  const sesiIds = new Set(tersimpan.sesi.map((s) => s && s.id).filter(Boolean));
  const deletedOrang = new Set(tersimpan.deletedOrangIds);
  const deletedSesi = new Set(tersimpan.deletedSesiIds);
  for (const id of masuk.deletedOrangIds) {
    if (!deletedOrang.has(id)) return false;
  }
  for (const id of masuk.deletedSesiIds) {
    if (!deletedSesi.has(id)) return false;
  }
  for (const orang of masuk.orang) {
    if (!orang || !orang.id) continue;
    if (deletedOrang.has(orang.id) || (masuk.deletedOrangIds || []).includes(orang.id)) continue;
    if (tersimpan.resetAt && !setelahReset(orang, tersimpan.resetAt) && !orangIds.has(orang.id)) continue;
    if (!orangIds.has(orang.id)) return false;
  }
  for (const sesi of masuk.sesi) {
    if (!sesi || !sesi.id) continue;
    if (deletedSesi.has(sesi.id) || (masuk.deletedSesiIds || []).includes(sesi.id)) continue;
    if (tersimpan.resetAt && !setelahReset(sesi, tersimpan.resetAt)) continue;
    if (!sesiIds.has(sesi.id)) return false;
  }
  if (Array.isArray(masuk.pengiriman)) {
    const kirimIds = new Set((tersimpan.pengiriman || []).map((item) => item && item.id).filter(Boolean));
    for (const item of masuk.pengiriman) {
      if (!item || !item.id) continue;
      if (tersimpan.resetAt && !setelahReset(item, tersimpan.resetAt)) continue;
      if (!kirimIds.has(item.id)) return false;
    }
  }
  return true;
}
