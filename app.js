(function () {
  const KUNCI_LOKAL = "qc-packing-uji-coba-v1";
  const DATA_KANBAN = [
    { warna: "Hijau", karakteristik: "Pemeriksaan standar, harga paling murah", target: 30 },
    { warna: "Biru", karakteristik: "Pemeriksaan lebih lama dan lebih detail", target: 45 },
    { warna: "Merah", karakteristik: "Pemeriksaan dengan ketelitian paling tinggi", target: 60 },
  ];
  const AWAL_ORANG = [
    { id: "contoh-qc-1", nama: "Petugas QC 1 (Contoh)", tim: "QC", absen: false },
    { id: "contoh-qc-2", nama: "Petugas QC 2 (Contoh)", tim: "QC", absen: false },
    { id: "contoh-qc-3", nama: "Petugas QC 3 (Contoh)", tim: "QC", absen: true },
    { id: "contoh-pk-1", nama: "Petugas Packing 1 (Contoh)", tim: "Packing", absen: false },
    { id: "contoh-pk-2", nama: "Petugas Packing 2 (Contoh)", tim: "Packing", absen: false },
    { id: "contoh-pk-3", nama: "Petugas Packing 3 (Contoh)", tim: "Packing", absen: true },
  ];

  const ui = {
    tab: sessionStorage.getItem("qc-packing-tab") || "absen",
    filterTim: "Semua",
    nsDibuka: "",
    rekapBagian: sessionStorage.getItem("qc-packing-rekap-bagian") === "ns" ? "ns" : "orang",
    rekapSemua: sessionStorage.getItem("qc-packing-rekap-semua") === "1",
    rekapTanggal: sessionStorage.getItem("qc-packing-rekap-tanggal") || "",
    readySemua: sessionStorage.getItem("qc-packing-ready-semua") === "1",
    readyTanggal: sessionStorage.getItem("qc-packing-ready-tanggal") || "",
    readyCari: "",
    kirimSemua: sessionStorage.getItem("qc-packing-kirim-semua") === "1",
    kirimTanggal: sessionStorage.getItem("qc-packing-kirim-tanggal") || "",
    kirimCari: "",
    kirimStatus: sessionStorage.getItem("qc-packing-kirim-status") || "Semua",
    sjSemua: sessionStorage.getItem("qc-packing-sj-semua") === "1",
    sjTanggal: sessionStorage.getItem("qc-packing-sj-tanggal") || "",
    sjCari: "",
    sjStatus: sessionStorage.getItem("qc-packing-sj-status") || "Semua",
    sjDraft: {},
    sjEditNs: "",
    sjPesan: "",
    aturNs: "",
    aturRequest: false,
    aturNamaSales: "",
    aturSj: "",
    aturPenerima: "",
    aturHp1: "",
    aturKontak2: "",
    aturHp2: "",
    aturAlamat: "",
    aturCatatanAlamat: "",
    aturAnggaranPacking: "",
    aturAnggaranKirim: "",
    aturRealisasiOngkir: "",
    aturPesan: "",
    anggaranNs: "",
    konfirmasiKirimNs: "",
    qcMode: "sendiri",
    pkMode: "sendiri",
    qcTim: ["Petugas QC 1 (Contoh)", "Petugas QC 2 (Contoh)"],
    pkTim: ["Petugas Packing 1 (Contoh)", "Petugas Packing 2 (Contoh)"],
    qcNama: "Petugas QC 1 (Contoh)",
    pkNama: "Petugas Packing 1 (Contoh)",
    qcNs: "",
    pkNs: "",
    qcForecastNs: "",
    pkForecastNs: "",
    forecastCari: "",
    forecastSemua: false,
    forecastTanggal: "",
    forecastTampil: null,
    gambarBesar: "",
    qcQtyAwal: "",
    pkQtyAwal: "",
    qcQtyMasuk: "",
    pkQtyMasuk: "",
    qcKanban: "Hijau",
    pkKanban: "Hijau",
    qcPesan: "",
    pkPesan: "",
    qcDitutup: "",
    pkDitutup: "",
    qcBagus: "",
    pkBagus: "",
    qcReject: "",
    pkReject: "",
    pkBaris: [{ pack: "", isi: "", ket: "" }],
    pkInsheetPack: "",
    pkInsheetIsi: "",
    qcAlasanLewat: "",
    pkAlasanLewat: "",
    qcPesanSelesai: "",
    pkPesanSelesai: "",
    holdId: "",
    holdAlasan: "",
    holdPesan: "",
    masterNama: "",
    masterPosisi: "",
    masterPesan: "",
    masterOk: "",
    masterHapusId: "",
    konfirmasiHapus: false,
    siap: false,
  };

  let data = keadaanAwal();
  let modeSimpan = "lokal";
  let sedangSimpan = false;
  let antreSimpan = false;
  let sidikLokal = "";
  let terakhirSinkron = null;
  let statusSinkron = "awal";
  let pernahBersama = false;
  let perluKirimUlang = false;
  let sedangTarik = false;
  let adaPerubahanLokal = false;

  function keadaanAwal() {
    return {
      version: 1,
      revision: 0,
      updatedAt: null,
      resetAt: null,
      deletedOrangIds: [],
      deletedSesiIds: [],
      orang: AWAL_ORANG.map((o) => ({ ...o })),
      sesi: [],
      absenTersimpan: false,
      tanggalAbsen: null,
      absenUpdatedAt: null,
      forecastBarangMasuk: [],
      forecastSyncedAt: null,
      pengiriman: [],
    };
  }

  const FORECAST_BAWAAN = [
    { noNs: "NS148466", produk: "Paperbag Miwa Large", customer: "Chrissa", sales: "", qtyPo: 500, qtyMasukGudang: 500, tanggalMasuk: "24 Des 2026 10:11", targetKirim: "", posisiBarang: "Gudang Ketapang", imageUrl: "https://api.sistem.printhink.id/upload/fileDocumentProductionEntryItem/1798082026532-56958b1a-WhatsApp%20Image%202026-12-24%20at%2010.12.43.jpeg" },
    { noNs: "NS150314", produk: "LAMB-006 LUNCH BOX L", customer: "Rachmat", sales: "", qtyPo: 40000, qtyMasukGudang: 40000, tanggalMasuk: "24 Des 2026 10:08", targetKirim: "", posisiBarang: "PALLET GUDANG", imageUrl: "https://api.sistem.printhink.id/upload/fileDocumentProductionEntryItem/1798081764877-5bf32b7d-WhatsApp%20Image%202026-12-24%20at%2009.28.37.jpeg" },
    { noNs: "NS150413", produk: "Kebab Packaging Custom P27 L8 T4 cm - chick-a-roo", customer: "Chickaroo", sales: "Deva Utami", qtyPo: 5000, qtyMasukGudang: 5000, tanggalMasuk: "24 Des 2026 09:46", targetKirim: "Senin, 14 Des 2026", posisiBarang: "PALLET GUDANG", imageUrl: "https://api.sistem.printhink.id/upload/fileDocumentProductionEntryItem/1798080435991-347347c7-WhatsApp%20Image%202026-12-24%20at%2009.27.48.jpeg" },
    { noNs: "NS150744", produk: "LAMB-005 LUNCH BOX M - HOMIE", customer: "Ratih", sales: "Ulfa Irwanti", qtyPo: 1000, qtyMasukGudang: 1000, tanggalMasuk: "24 Des 2026 09:45", targetKirim: "Sabtu, 19 Des 2026", posisiBarang: "PALLET GUDANG", imageUrl: "https://api.sistem.printhink.id/upload/fileDocumentProductionEntryItem/1798080378057-d6157b5b-WhatsApp%20Image%202026-12-24%20at%2009.26.45.jpeg" },
    { noNs: "NS151094", produk: "LAMF-027 Snack Box 12 x 16 (LAMINASI) - enin bakehouse", customer: "Ria Awalliya", sales: "Deva Utami", qtyPo: 1000, qtyMasukGudang: 1000, tanggalMasuk: "24 Des 2026 09:33", targetKirim: "Jumat, 18 Des 2026", posisiBarang: "PALLET GUDANG", imageUrl: "https://api.sistem.printhink.id/upload/fileDocumentProductionEntryItem/1798079648877-4b1a57e8-WhatsApp%20Image%202026-12-24%20at%2009.26.06%20(1).jpeg" },
  ];

  function stempel() {
    return new Date().toISOString();
  }

  function jamWib(nilai) {
    const dasar = nilai ? new Date(nilai) : new Date();
    if (Number.isNaN(dasar.getTime())) return "";
    const wib = new Date(dasar.getTime() + 7 * 60 * 60 * 1000);
    return `${String(wib.getUTCHours()).padStart(2, "0")}.${String(wib.getUTCMinutes()).padStart(2, "0")}`;
  }

  function modeMandiri() {
    return Boolean(window.UJI_COBA_MANDIRI || location.protocol === "file:");
  }

  const HARI_PANJANG = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const HARI_PENDEK = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const BULAN_PENDEK = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

  function bagianWib(nilai) {
    const d = nilai ? new Date(nilai) : new Date();
    if (Number.isNaN(d.getTime())) return null;
    const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000);
    return {
      tahun: wib.getUTCFullYear(),
      bulan: wib.getUTCMonth() + 1,
      tanggal: wib.getUTCDate(),
      hari: wib.getUTCDay(),
      jam: wib.getUTCHours(),
      menit: wib.getUTCMinutes(),
    };
  }

  function tanggalWib(nilai) {
    const bagian = bagianWib(nilai || undefined);
    if (!bagian) return "";
    return `${bagian.tahun}-${String(bagian.bulan).padStart(2, "0")}-${String(bagian.tanggal).padStart(2, "0")}`;
  }

  function hariIni() {
    return tanggalWib();
  }

  function tanggalDipilih() {
    return ui.rekapTanggal || hariIni();
  }

  function geserTanggal(ymd, langkah) {
    const [tahun, bulan, tanggal] = String(ymd || hariIni()).split("-").map(Number);
    const d = new Date(Date.UTC(tahun, bulan - 1, tanggal + langkah));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
  }

  function teksTanggal(ymd, pendek) {
    const [tahun, bulan, tanggal] = String(ymd || "").split("-").map(Number);
    if (!tahun || !bulan || !tanggal) return "";
    const hari = new Date(Date.UTC(tahun, bulan - 1, tanggal)).getUTCDay();
    const namaHari = pendek ? HARI_PENDEK[hari] : HARI_PANJANG[hari];
    return `${namaHari}, ${tanggal} ${BULAN_PENDEK[bulan - 1]} ${tahun}`;
  }

  function teksTanggalPendek(ymd) {
    const [tahun, bulan, tanggal] = String(ymd || "").split("-").map(Number);
    if (!tahun || !bulan || !tanggal) return "";
    const hari = new Date(Date.UTC(tahun, bulan - 1, tanggal)).getUTCDay();
    return `${HARI_PENDEK[hari]}, ${tanggal} ${BULAN_PENDEK[bulan - 1]}`;
  }

  function tanggalSesi(sesi) {
    return tanggalWib(sesi && sesi.mulaiIso) || tanggalWib(sesi && sesi.selesaiIso) || "";
  }

  function jamSesi(sesi) {
    return jamWib(sesi && sesi.mulaiIso) || (sesi && sesi.mulai) || "";
  }

  function teksMulaiAktif(sesi) {
    const hari = tanggalSesi(sesi);
    const jam = jamSesi(sesi);
    if (hari && hari !== hariIni()) return `${teksTanggalPendek(hari)} · ${jam}`;
    return jam;
  }

  function simpanPilihanHari() {
    sessionStorage.setItem("qc-packing-rekap-semua", ui.rekapSemua ? "1" : "0");
    sessionStorage.setItem("qc-packing-rekap-tanggal", tanggalDipilih());
  }

  function pilihHariRekap(ymd) {
    ui.rekapSemua = false;
    ui.rekapTanggal = ymd || hariIni();
    ui.nsDibuka = "";
    simpanPilihanHari();
    gambar();
  }

  function sekarangIso() {
    return new Date().toISOString();
  }

  function jamDariIso(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function menitAntara(mulaiIso, selesaiIso) {
    const a = new Date(mulaiIso).getTime();
    const b = new Date(selesaiIso).getTime();
    if (Number.isNaN(a) || Number.isNaN(b)) return 0;
    return Math.max(0, (b - a) / 60000);
  }

  function menitHold(holds, sampaiIso) {
    return (holds || []).reduce((jumlah, h) => jumlah + menitAntara(h.mulaiIso, h.selesaiIso || sampaiIso), 0);
  }

  function durasiKerja(sesi, selesaiIso) {
    return Math.max(0, menitAntara(sesi.mulaiIso, selesaiIso) - menitHold(sesi.holds, selesaiIso));
  }

  function formatAngka(n) {
    return Number(n || 0).toLocaleString("id-ID", { maximumFractionDigits: 2 });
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

  function teksRupiah(nilai) {
    const n = Math.round(Number(nilai) || 0);
    const abs = Math.abs(n).toLocaleString("id-ID");
    return n < 0 ? `-Rp. ${abs}` : `Rp. ${abs}`;
  }

  function sisaOngkir(item) {
    return angkaAnggaran(item && item.anggaranKirim) - angkaAnggaran(item && item.realisasiOngkir);
  }

  function anggotaSesi(s) {
    return s.anggota && s.anggota.length > 0 ? s.anggota : [s.nama];
  }

  function kerjaBersama(s) {
    return anggotaSesi(s).length > 1;
  }

  function angka(nilai) {
    return Math.max(0, Number(nilai) || 0);
  }

  function targetPerSeribu(kanban) {
    return DATA_KANBAN.find((k) => k.warna === kanban)?.target ?? 0;
  }

  function jumlahOrangSesi(s) {
    return Math.max(1, anggotaSesi(s).length);
  }

  function adaIsi(nilai) {
    return nilai !== undefined && nilai !== null && String(nilai).trim() !== "";
  }

  function qtyPoSesi(s) {
    if (adaIsi(s && s.qtyPo)) return angka(s.qtyPo);
    return angka(s && s.qtyAwal);
  }

  function qtyMasukSesi(s) {
    if (adaIsi(s && s.qtyMasukGudang)) return angka(s.qtyMasukGudang);
    return qtyPoSesi(s);
  }

  function teksQtyPo(s) {
    return `${formatAngka(qtyPoSesi(s))}${s.tim === "Packing" ? "" : " lembar"}`;
  }

  function teksQtyMasuk(s) {
    return `${formatAngka(qtyMasukSesi(s))}${s.tim === "Packing" ? "" : " lembar"}`;
  }

  function qtyInsheet(s) {
    if (adaIsi(s && s.insheetQty)) return angka(s.insheetQty);
    return angka(s && s.insheetPack) * angka(s && s.insheetIsiPerPack);
  }

  function teksInsheet(s) {
    if (!s || s.tim !== "Packing") return "-";
    if (s.status !== "selesai") return "-";
    const pack = angka(s.insheetPack);
    const isi = angka(s.insheetIsiPerPack);
    const qty = qtyInsheet(s);
    if (pack <= 0 && qty <= 0) return "Insheet: tidak ada";
    return `Insheet: ${formatAngka(pack)} pack × ${formatAngka(isi)} = ${formatAngka(qty)}`;
  }

  function barisPackingKosong() {
    return { pack: "", isi: "", ket: "" };
  }

  function resetBarisPacking() {
    ui.pkBaris = [barisPackingKosong()];
  }

  function barisPackingUi() {
    if (!Array.isArray(ui.pkBaris) || ui.pkBaris.length === 0) resetBarisPacking();
    return ui.pkBaris.map((baris, indeks) => ({
      nomor: indeks + 1,
      label: `Packing ${indeks + 1}`,
      pack: baris.pack,
      isi: baris.isi,
      ket: baris.ket,
    }));
  }

  function itemPackingValid(pack, isi) {
    return angka(pack) > 0 && angka(isi) > 0;
  }

  function daftarItemPackingUi() {
    return barisPackingUi()
      .filter((baris) => itemPackingValid(baris.pack, baris.isi))
      .map((baris) => {
        const jumlahPack = angka(baris.pack);
        const isiPerPack = angka(baris.isi);
        return {
          label: baris.label,
          jumlahPack,
          isiPerPack,
          totalPcs: jumlahPack * isiPerPack,
          keterangan: String(baris.ket || "").trim(),
        };
      });
  }

  function daftarItemPackingSesi(s) {
    if (Array.isArray(s && s.packingItems) && s.packingItems.length > 0) {
      return s.packingItems.map((item, indeks) => {
        const jumlahPack = angka(item.jumlahPack);
        const isiPerPack = angka(item.isiPerPack);
        const totalPcs = adaIsi(item.totalPcs) ? angka(item.totalPcs) : jumlahPack * isiPerPack;
        return {
          label: item.label || `Packing ${indeks + 1}`,
          jumlahPack,
          isiPerPack,
          totalPcs,
          keterangan: String(item.keterangan || "").trim(),
        };
      });
    }
    const jumlahPack = angka(s && s.jumlahPack);
    const isiPerPack = angka(s && s.isiPerPack);
    const totalPcs = adaIsi(s && s.qtyPacking)
      ? angka(s.qtyPacking)
      : adaIsi(s && s.totalPcs)
        ? angka(s.totalPcs)
        : adaIsi(s && s.qty) && !(jumlahPack > 0 && isiPerPack > 0)
          ? angka(s.qty)
          : jumlahPack * isiPerPack;
    return [{
      label: "Packing 1",
      jumlahPack,
      isiPerPack: isiPerPack || (jumlahPack > 0 ? totalPcs / jumlahPack : 0),
      totalPcs,
      keterangan: "",
    }];
  }

  function totalPackItem(items) {
    return (items || []).reduce((jumlah, item) => jumlah + angka(item.jumlahPack), 0);
  }

  function totalPcsItem(items) {
    return (items || []).reduce((jumlah, item) => jumlah + angka(item.totalPcs), 0);
  }

  function htmlHasilPacking(items, insheetTeks, opsi) {
    const daftar = items || [];
    const totalPack = totalPackItem(daftar);
    const totalPcs = totalPcsItem(daftar);
    const rincian = daftar.length > 1 ? ` · ${daftar.length} rincian` : "";
    const gulir = Boolean(opsi && opsi.gulir && daftar.length > 5);
    return `
      <div class="hasil-packing">
        <div class="hasil-packing-judul">Total ${formatAngka(totalPack)} Pack (${formatAngka(totalPcs)} Pcs)${rincian}</div>
        <div class="hasil-packing-kartu${gulir ? " hasil-packing-kartu-gulir" : ""}">
          ${daftar.length === 0 ? `<div class="hasil-packing-kosong">Belum ada hasil packing.</div>` : daftar.map((item) => `
            <div class="hasil-packing-baris">
              <div class="badge-pack"><span>${esc(formatAngka(item.jumlahPack))}</span><small>Pack</small></div>
              <div class="hasil-packing-teks">@${esc(formatAngka(item.isiPerPack))} Pcs (Total ${esc(formatAngka(item.totalPcs))} Pcs)${item.keterangan ? ` - ${esc(item.keterangan)}` : ""}</div>
            </div>
          `).join("")}
        </div>
        ${insheetTeks ? `<div class="hasil-packing-insheet">${esc(insheetTeks)}</div>` : ""}
      </div>
    `;
  }

  function teksRingkasPacking() {
    const items = daftarItemPackingUi();
    const insheetPack = angka(ui.pkInsheetPack);
    const insheetIsi = angka(ui.pkInsheetIsi);
    const insheetTeks = insheetPack > 0 || insheetIsi > 0
      ? `Insheet: ${formatAngka(insheetPack)} pack × ${formatAngka(insheetIsi)} = ${formatAngka(insheetPack * insheetIsi)}`
      : "";
    return htmlHasilPacking(items, insheetTeks, { gulir: true });
  }

  function htmlDaftarBarisPacking() {
    const baris = barisPackingUi();
    return `
      <div class="daftar-packing">
        <div class="baris-input-packing kepala-packing">
          <span></span>
          <span>Jumlah Pack</span>
          <span>Jumlah Per Pack</span>
          <span>Keterangan</span>
          <span></span>
        </div>
        ${baris.map((item, indeks) => `
          <div class="baris-input-packing">
            <span class="nomor-packing">${item.nomor}</span>
            <input type="number" min="0" inputmode="decimal" data-field="pkBaris-${indeks}-pack" data-pk-index="${indeks}" data-pk-kolom="pack" value="${esc(item.pack)}" placeholder="jumlah pack" aria-label="Jumlah pack baris ${item.nomor}">
            <input type="number" min="0" inputmode="decimal" data-field="pkBaris-${indeks}-isi" data-pk-index="${indeks}" data-pk-kolom="isi" value="${esc(item.isi)}" placeholder="jumlah per pack" aria-label="Jumlah per pack baris ${item.nomor}">
            <input type="text" data-field="pkBaris-${indeks}-ket" data-pk-index="${indeks}" data-pk-kolom="ket" value="${esc(item.ket)}" placeholder="Keterangan" aria-label="Keterangan baris ${item.nomor}">
            ${indeks === 0 ? `<span></span>` : `<button type="button" class="hapus-packing" data-aksi="hapus-packing" data-index="${indeks}" aria-label="Hapus baris ${item.nomor}">×</button>`}
          </div>
        `).join("")}
        <button type="button" class="btn diam kecil" data-aksi="tambah-packing">+ Tambah Packing</button>
      </div>
    `;
  }

  function catatBarisPacking(el) {
    const indeks = Number(el.getAttribute("data-pk-index"));
    const kolom = el.getAttribute("data-pk-kolom");
    if (!Number.isInteger(indeks) || indeks < 0 || !kolom) return false;
    if (!Array.isArray(ui.pkBaris) || !ui.pkBaris[indeks]) return false;
    ui.pkBaris[indeks][kolom] = el.value;
    return true;
  }

  function targetWaktu(s) {
    const jumlahOrang = jumlahOrangSesi(s);
    const qty = qtyMasukSesi(s);
    if (s.tim === "Packing") return ((20 * qty) / 1000) / jumlahOrang;
    return ((targetPerSeribu(s.kanban) * qty) / 1000) / jumlahOrang;
  }

  function teksDasarTarget(s) {
    const jumlahOrang = jumlahOrangSesi(s);
    const dasar = s.tim === "Packing"
      ? `untuk qty masuk gudang ${formatAngka(qtyMasukSesi(s))}`
      : `untuk kanban ${s.kanban}, qty masuk gudang ${formatAngka(qtyMasukSesi(s))}`;
    if (jumlahOrang > 1) return `${dasar}, dibagi ${jumlahOrang} orang`;
    return dasar;
  }

  function lewatWaktu(s, durasi) {
    return durasi !== null && durasi !== undefined && durasi > targetWaktu(s);
  }

  function qtyPacking(s) {
    if (Array.isArray(s && s.packingItems) && s.packingItems.length > 0) {
      return totalPcsItem(daftarItemPackingSesi(s));
    }
    if (adaIsi(s && s.qtyPacking)) return angka(s.qtyPacking);
    if (adaIsi(s && s.totalPcs)) return angka(s.totalPcs);
    if (s.jumlahPack !== undefined && s.jumlahPack !== "" && s.isiPerPack !== undefined && s.isiPerPack !== "") {
      return angka(s.jumlahPack) * angka(s.isiPerPack);
    }
    if (s.qty !== undefined && s.qty !== "") return angka(s.qty);
    return angka(s.qtyBagus) + angka(s.qtyReject);
  }

  function qtyKurang(s) {
    if (s.status !== "selesai") return 0;
    return Math.max(0, qtyMasukSesi(s) - qtySesi(s));
  }

  function alasanHold(s) {
    const daftar = (s.holds || []).map((h) => h.alasan).filter((a) => a !== "");
    return daftar.length > 0 ? daftar.join("; ") : "-";
  }

  function qtySesi(s) {
    if (s.status === "selesai") {
      if (s.tim === "Packing") return qtyPacking(s);
      return angka(s.qtyBagus) + angka(s.qtyReject);
    }
    return angka(s.qty);
  }

  function holdSelesai(s) {
    return menitHold(s.holds, s.selesaiIso || sekarangIso());
  }

  function esc(nilai) {
    return String(nilai ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function hadir(tim) {
    return data.orang.filter((o) => o.tim === tim && !o.absen);
  }

  function absen(tim) {
    return data.orang.filter((o) => o.tim === tim && o.absen);
  }

  function salinanData() {
    return JSON.parse(JSON.stringify(data));
  }

  function bacaLokal() {
    try {
      const mentah = localStorage.getItem(KUNCI_LOKAL);
      if (!mentah) return null;
      const parsed = JSON.parse(mentah);
      if (!parsed || !Array.isArray(parsed.orang) || !Array.isArray(parsed.sesi)) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function tulisLokal(state) {
    localStorage.setItem(KUNCI_LOKAL, JSON.stringify(state));
  }

  function rapikanOrang(daftar) {
    return daftar
      .map((o, i) => {
        const nama = String(o && o.nama ? o.nama : "").trim();
        const tim = o && o.tim === "Packing" ? "Packing" : "QC";
        if (!nama) return null;
        return {
          id: o.id || `orang-${tim}-${i}-${nama}`,
          nama,
          tim,
          absen: Boolean(o.absen),
          updatedAt: o.updatedAt || null,
        };
      })
      .filter(Boolean);
  }

  function namaSama(a, b) {
    return String(a || "").trim().toLocaleLowerCase("id-ID") === String(b || "").trim().toLocaleLowerCase("id-ID");
  }

  function pakaiData(state) {
    const orang = Array.isArray(state.orang) ? rapikanOrang(state.orang) : keadaanAwal().orang;
    data = {
      version: 1,
      revision: Number(state.revision) || 0,
      updatedAt: state.updatedAt || null,
      resetAt: state.resetAt || null,
      deletedOrangIds: Array.isArray(state.deletedOrangIds) ? state.deletedOrangIds : [],
      deletedSesiIds: Array.isArray(state.deletedSesiIds) ? state.deletedSesiIds : [],
      orang,
      sesi: Array.isArray(state.sesi) ? state.sesi : [],
      absenTersimpan: Boolean(state.absenTersimpan),
      tanggalAbsen: state.tanggalAbsen || null,
      absenUpdatedAt: state.absenUpdatedAt || null,
      forecastBarangMasuk: Array.isArray(state.forecastBarangMasuk) ? state.forecastBarangMasuk : [],
      forecastSyncedAt: state.forecastSyncedAt || null,
      pengiriman: Array.isArray(state.pengiriman) ? state.pengiriman : [],
    };
    if (data.tanggalAbsen && data.tanggalAbsen !== hariIni()) {
      data.absenTersimpan = false;
    }
  }

  function tangkapFokus() {
    const el = document.activeElement;
    if (!el || el === document.body || !el.getAttribute) return null;
    return {
      field: el.getAttribute("data-field"),
      aksi: el.getAttribute("data-aksi"),
      id: el.getAttribute("data-id"),
      mulai: typeof el.selectionStart === "number" ? el.selectionStart : null,
      akhir: typeof el.selectionEnd === "number" ? el.selectionEnd : null,
      gulir: window.scrollY,
    };
  }

  function pulihkanFokus(jejak) {
    if (!jejak) return;
    let el = null;
    if (jejak.field) el = document.querySelector(`[data-field="${jejak.field}"]`);
    else if (jejak.aksi && jejak.id) el = document.querySelector(`[data-aksi="${jejak.aksi}"][data-id="${CSS.escape(jejak.id)}"]`);
    else if (jejak.aksi) el = document.querySelector(`[data-aksi="${jejak.aksi}"]`);
    if (el && typeof el.focus === "function") {
      el.focus();
      if (jejak.mulai !== null && typeof el.setSelectionRange === "function") {
        try {
          el.setSelectionRange(jejak.mulai, jejak.akhir ?? jejak.mulai);
        } catch {
          /* sebagian input tidak mendukung pilihan teks */
        }
      }
    }
    if (typeof jejak.gulir === "number") window.scrollTo(0, jejak.gulir);
  }

  function teksStatusSinkron() {
    if (modeMandiri()) return "Tersimpan di perangkat ini";
    if (statusSinkron === "sambung") return "Menyambung ulang...";
    if (statusSinkron === "live" && terakhirSinkron) return `Live · sinkron ${jamWib(terakhirSinkron)}`;
    if (modeSimpan === "bersama") return "Live";
    return "Menyambung ulang...";
  }

  function tandaiSinkronBerhasil() {
    statusSinkron = "live";
    terakhirSinkron = new Date().toISOString();
    modeSimpan = "bersama";
    pernahBersama = true;
  }

  async function muatAwal() {
    const lokal = bacaLokal();
    if (modeMandiri()) {
      modeSimpan = "lokal";
      statusSinkron = "lokal";
      if (lokal) pakaiData(lokal);
      ui.siap = true;
      gambar();
      return;
    }
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (res.ok) {
        const body = await res.json();
        if (body && body.ok && body.state) {
          pakaiData(body.state);
          sidikLokal = body.sidik || "";
          tulisLokal(data);
          tandaiSinkronBerhasil();
          ui.siap = true;
          gambar();
          muatForecast();
          return;
        }
      }
    } catch {
      /* coba lagi lewat sinkron berkala */
    }
    modeSimpan = "lokal";
    statusSinkron = "sambung";
    if (lokal) pakaiData(lokal);
    ui.siap = true;
    gambar();
    muatForecast();
  }

  function terapkanServer(body) {
    if (!body || !body.state) return false;
    const sidikBaru = body.sidik || "";
    const revisiBaru = Number(body.revision ?? body.state.revision) || 0;
    const berubah = sidikBaru ? sidikBaru !== sidikLokal : revisiBaru !== (Number(data.revision) || 0);
    if (!berubah) {
      data.revision = revisiBaru;
      return false;
    }
    pakaiData(body.state);
    sidikLokal = sidikBaru;
    tulisLokal(data);
    return true;
  }

  async function simpan() {
    tulisLokal(data);
    adaPerubahanLokal = true;
    if (modeMandiri()) return;
    if (modeSimpan !== "bersama" && !pernahBersama) {
      perluKirimUlang = true;
      return;
    }
    if (sedangSimpan) {
      antreSimpan = true;
      return;
    }
    sedangSimpan = true;
    try {
      const res = await fetch("/api/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: salinanData() }),
      });
      if (!res.ok) throw new Error("gagal simpan");
      const body = await res.json();
      const berubah = terapkanServer(body);
      tandaiSinkronBerhasil();
      perluKirimUlang = false;
      adaPerubahanLokal = false;
      if (berubah) gambar();
      else gambarStatusSaja();
    } catch {
      statusSinkron = "sambung";
      modeSimpan = "lokal";
      perluKirimUlang = true;
      gambarStatusSaja();
    } finally {
      sedangSimpan = false;
      if (antreSimpan) {
        antreSimpan = false;
        simpan();
      }
    }
  }

  async function tarikBersama(segar) {
    if (modeMandiri() || sedangTarik) return;
    sedangTarik = true;
    try {
      if (pernahBersama && (adaPerubahanLokal || perluKirimUlang) && !sedangSimpan) {
        await simpan();
        return;
      }
      if (pernahBersama && (adaPerubahanLokal || sedangSimpan)) return;
      const sudahPernahBersama = pernahBersama;
      const revisiSebelum = Number(data.revision) || 0;
      const res = await fetch(segar ? "/api/state?segar=1" : "/api/state", { cache: "no-store" });
      if (!res.ok) throw new Error("gagal tarik");
      const body = await res.json();
      if (!body || !body.ok || !body.state) throw new Error("data tidak lengkap");
      if (sedangSimpan || (Number(data.revision) || 0) !== revisiSebelum) {
        tandaiSinkronBerhasil();
        gambarStatusSaja();
        return;
      }
      const berubah = terapkanServer(body);
      tandaiSinkronBerhasil();
      if (!sudahPernahBersama) {
        adaPerubahanLokal = false;
        perluKirimUlang = false;
      }
      if (berubah) gambar();
      else gambarStatusSaja();
    } catch {
      statusSinkron = "sambung";
      if (!pernahBersama) modeSimpan = "lokal";
      gambarStatusSaja();
    } finally {
      sedangTarik = false;
    }
  }

  function gambarStatusSaja() {
    const el = document.getElementById("status-sinkron");
    if (!el) return;
    el.textContent = teksStatusSinkron();
    el.classList.toggle("sambung", statusSinkron === "sambung");
  }

  function ubahAbsen(id, nilai) {
    const waktuUbah = stempel();
    data.orang = data.orang.map((o) => (o.id === id ? { ...o, absen: nilai, updatedAt: waktuUbah } : o));
    data.absenTersimpan = false;
    data.absenUpdatedAt = waktuUbah;
    simpan();
    gambar();
  }

  function simpanMaster() {
    const nama = ui.masterNama.trim();
    const posisi = ui.masterPosisi;
    ui.masterOk = "";
    if (!nama) {
      ui.masterPesan = "Isi nama dulu sebelum menyimpan.";
      gambar();
      return;
    }
    if (posisi !== "QC" && posisi !== "Packing") {
      ui.masterPesan = "Pilih posisi QC atau Packing.";
      gambar();
      return;
    }
    if (data.orang.some((o) => o.tim === posisi && namaSama(o.nama, nama))) {
      ui.masterPesan = `Nama itu sudah ada di posisi ${posisi}.`;
      gambar();
      return;
    }
    data.orang = [
      ...data.orang,
      { id: `orang-${Date.now()}`, nama, tim: posisi, absen: false, updatedAt: stempel() },
    ];
    ui.masterNama = "";
    ui.masterPesan = "";
    ui.masterOk = `${nama} tersimpan di master data dan muncul di daftar absensi Tim ${posisi}.`;
    simpan();
    gambar();
  }

  function simpanAbsensi() {
    data.absenTersimpan = true;
    data.tanggalAbsen = hariIni();
    data.absenUpdatedAt = stempel();
    simpan();
    gambar();
  }

  function mulaiSesi(tim) {
    const mode = tim === "QC" ? ui.qcMode : ui.pkMode;
    const daftarHadir = hadir(tim);
    const namaPilihan = tim === "QC" ? ui.qcNama : ui.pkNama;
    const namaAktif = daftarHadir.some((o) => o.nama === namaPilihan) ? namaPilihan : daftarHadir[0]?.nama ?? "";
    const anggotaPilihan = (tim === "QC" ? ui.qcTim : ui.pkTim).filter((n) => daftarHadir.some((o) => o.nama === n));
    const ns = tim === "QC" ? ui.qcNs : ui.pkNs;
    const qtyAwal = tim === "QC" ? ui.qcQtyAwal : ui.pkQtyAwal;
    const qtyMasuk = tim === "QC" ? ui.qcQtyMasuk : ui.pkQtyMasuk;
    const kanban = tim === "QC" ? ui.qcKanban : ui.pkKanban;
    const anggota = mode === "bersama" ? anggotaPilihan : [namaAktif];
    const nama = anggota.join(" & ");
    const nsBersih = rapikanNoNs(ns);
    const setPesan = (pesan) => {
      if (tim === "QC") ui.qcPesan = pesan;
      else ui.pkPesan = pesan;
    };

    if (!nsBersih) {
      setPesan("Isi No NS dulu sebelum klik Mulai.");
      gambar();
      return;
    }
    if (qtyAwal.trim() === "" || Number.isNaN(Number(qtyAwal)) || Number(qtyAwal) <= 0) {
      setPesan("Isi Qty PO dengan angka lebih dari 0 sebelum klik Mulai.");
      gambar();
      return;
    }
    if (qtyMasuk.trim() === "" || Number.isNaN(Number(qtyMasuk)) || Number(qtyMasuk) <= 0) {
      setPesan("Isi Qty masuk gudang dengan angka lebih dari 0 sebelum klik Mulai.");
      gambar();
      return;
    }
    if (mode === "bersama" && anggota.length < 2) {
      setPesan("Untuk kerja bersama, pilih minimal 2 petugas.");
      gambar();
      return;
    }
    const sibuk = anggota.filter((n) =>
      data.sesi.some((s) => s.tim === tim && anggotaSesi(s).includes(n) && s.status === "berjalan")
    );
    if (sibuk.length > 0) {
      setPesan(`${sibuk.join(", ")} masih punya sesi yang sedang berjalan. Selesaikan atau Hold sesi itu dulu, baru mulai barang lain.`);
      gambar();
      return;
    }

    const mulaiIso = sekarangIso();
    const baru = {
      id: `${tim}-${Date.now()}`,
      tim,
      nama,
      anggota,
      ns: nsBersih,
      mulaiIso,
      selesaiIso: "",
      mulai: jamDariIso(mulaiIso),
      selesai: "",
      durasiMenit: null,
      qty: "",
      qtyAwal: String(Number(qtyAwal)),
      qtyPo: String(Number(qtyAwal)),
      qtyMasukGudang: String(Number(qtyMasuk)),
      kanban,
      alasanLewat: "",
      qtyBagus: "",
      qtyReject: "",
      jumlahPack: "",
      isiPerPack: "",
      packingItems: [],
      qtyPacking: "",
      totalPcs: "",
      insheetPack: "",
      insheetIsiPerPack: "",
      insheetQty: "",
      produk: "",
      customer: "",
      sales: "",
      imageUrl: "",
      status: "berjalan",
      holds: [],
      updatedAt: mulaiIso,
    };
    const forecastDipilih = itemForecastDipilih(tim);
    if (forecastDipilih && nsKunci(forecastDipilih.noNs) === nsKunci(nsBersih)) {
      baru.produk = forecastDipilih.produk || "";
      baru.customer = forecastDipilih.customer || "";
      baru.sales = forecastDipilih.sales || "";
      baru.imageUrl = urlGambarForecast(forecastDipilih);
    }
    data.sesi = [baru, ...data.sesi];
    const pesan = `Mulai tercatat pukul ${baru.mulai} untuk ${nama}, NS ${nsBersih}. Waktu dihitung sejak klik Mulai, sebelum geser barang.`;
    if (tim === "QC") {
      ui.qcPesan = pesan;
      ui.qcNs = "";
      ui.qcQtyAwal = "";
      ui.qcQtyMasuk = "";
      ui.qcForecastNs = "";
    } else {
      ui.pkPesan = pesan;
      ui.pkNs = "";
      ui.pkQtyAwal = "";
      ui.pkQtyMasuk = "";
      ui.pkForecastNs = "";
    }
    simpan();
    gambar();
  }

  function bukaHold(id) {
    ui.holdId = id;
    ui.holdAlasan = "";
    ui.holdPesan = "";
    gambar();
  }

  function batalHold() {
    ui.holdId = "";
    ui.holdAlasan = "";
    ui.holdPesan = "";
    gambar();
  }

  function simpanHold() {
    const alasan = ui.holdAlasan.trim();
    if (!alasan) {
      ui.holdPesan = "Alasan hold wajib diisi.";
      gambar();
      return;
    }
    const jamIso = sekarangIso();
    const jam = jamDariIso(jamIso);
    const target = data.sesi.find((s) => s.id === ui.holdId);
    data.sesi = data.sesi.map((s) =>
      s.id === ui.holdId
        ? {
            ...s,
            status: "hold",
            updatedAt: jamIso,
            holds: [...s.holds, { mulaiIso: jamIso, selesaiIso: "", mulai: jam, selesai: "", alasan }],
          }
        : s
    );
    if (target) {
      const pesan = `Hold dimulai pukul ${jam} untuk ${target.nama}, NS ${target.ns}. Alasan: ${alasan}. Perhitungan waktu berhenti selama hold.`;
      if (target.tim === "QC") ui.qcPesan = pesan;
      else ui.pkPesan = pesan;
    }
    ui.holdId = "";
    ui.holdAlasan = "";
    ui.holdPesan = "";
    simpan();
    gambar();
  }

  function lanjutkanHold(id) {
    const jamIso = sekarangIso();
    const jam = jamDariIso(jamIso);
    const target = data.sesi.find((s) => s.id === id);
    if (!target) return;
    const sesiJalan = data.sesi.filter((s) =>
      s.id !== id && s.tim === target.tim && s.status === "berjalan" && anggotaSesi(target).some((n) => anggotaSesi(s).includes(n))
    );
    if (sesiJalan.length > 0) {
      const sibuk = anggotaSesi(target).filter((n) => sesiJalan.some((s) => anggotaSesi(s).includes(n)));
      const nsJalan = Array.from(new Set(sesiJalan.map((s) => tampilNs(s.ns)))).join(", ");
      const pesan = `${sibuk.join(", ")} sedang mengerjakan NS ${nsJalan}. Selesaikan atau Hold sesi yang sedang berjalan dulu sebelum melanjutkan sesi ini.`;
      if (target.tim === "QC") ui.qcPesan = pesan;
      else ui.pkPesan = pesan;
      gambar();
      return;
    }
    data.sesi = data.sesi.map((s) =>
      s.id === id
        ? {
            ...s,
            status: "berjalan",
            updatedAt: jamIso,
            holds: s.holds.map((h, i) =>
              i === s.holds.length - 1 && !h.selesaiIso ? { ...h, selesaiIso: jamIso, selesai: jam } : h
            ),
          }
        : s
    );
    if (target) {
      const pesan = `Hold selesai pukul ${jam}. Perhitungan waktu ${target.nama}, NS ${target.ns}, berjalan lagi.`;
      if (target.tim === "QC") ui.qcPesan = pesan;
      else ui.pkPesan = pesan;
    }
    simpan();
    gambar();
  }

  function bukaSelesai(tim, id) {
    if (tim === "QC") {
      ui.qcDitutup = id;
      ui.qcBagus = "";
      ui.qcReject = "";
      ui.qcAlasanLewat = "";
      ui.qcPesanSelesai = "";
    } else {
      ui.pkDitutup = id;
      resetBarisPacking();
      ui.pkInsheetPack = "";
      ui.pkInsheetIsi = "";
      ui.pkAlasanLewat = "";
      ui.pkPesanSelesai = "";
    }
    gambar();
  }

  function batalSelesai(tim) {
    if (tim === "QC") {
      ui.qcDitutup = "";
      ui.qcPesanSelesai = "";
    } else {
      ui.pkDitutup = "";
      ui.pkPesanSelesai = "";
    }
    gambar();
  }

  function simpanSelesai(tim) {
    const id = tim === "QC" ? ui.qcDitutup : ui.pkDitutup;
    const bagus = ui.qcBagus;
    const reject = ui.qcReject;
    const barisPacking = barisPackingUi();
    const insheetPackMentah = ui.pkInsheetPack.trim();
    const insheetIsiMentah = ui.pkInsheetIsi.trim();
    const insheetPackNilai = insheetPackMentah === "" ? 0 : Number(insheetPackMentah);
    const insheetIsiNilai = insheetIsiMentah === "" ? 0 : Number(insheetIsiMentah);
    const alasanLewat = (tim === "QC" ? ui.qcAlasanLewat : ui.pkAlasanLewat).trim();
    const setPesan = (pesan) => {
      if (tim === "QC") ui.qcPesanSelesai = pesan;
      else ui.pkPesanSelesai = pesan;
    };
    if (tim === "QC") {
      if (bagus.trim() === "" || reject.trim() === "") {
        setPesan("Isi qty bagus dan qty reject dulu. Kalau tidak ada reject, isi 0.");
        gambar();
        return;
      }
      if (Number.isNaN(Number(bagus)) || Number.isNaN(Number(reject)) || Number(bagus) < 0 || Number(reject) < 0) {
        setPesan("Qty bagus dan qty reject harus berupa angka.");
        gambar();
        return;
      }
    } else {
      for (const baris of barisPacking) {
        const packMentah = String(baris.pack || "").trim();
        const isiMentah = String(baris.isi || "").trim();
        const wajib = baris.nomor === 1;
        if (!wajib && packMentah === "" && isiMentah === "") continue;
        if (packMentah === "" || isiMentah === "") {
          setPesan(`${baris.label}: isi Jumlah Pack dan Jumlah Per Pack.`);
          gambar();
          return;
        }
        if (Number.isNaN(Number(packMentah)) || Number.isNaN(Number(isiMentah)) || Number(packMentah) <= 0 || Number(isiMentah) <= 0) {
          setPesan(`${baris.label}: Jumlah Pack dan Jumlah Per Pack harus lebih dari 0.`);
          gambar();
          return;
        }
      }
      if (Number.isNaN(insheetPackNilai) || Number.isNaN(insheetIsiNilai) || insheetPackNilai < 0 || insheetIsiNilai < 0) {
        setPesan("Berapa pack insheet dan 1 pack-nya berapa harus berupa angka 0 atau lebih.");
        gambar();
        return;
      }
      if (insheetPackNilai > 0 && insheetIsiNilai <= 0) {
        setPesan("Kalau ada pack insheet, isi 1 pack-nya harus lebih dari 0.");
        gambar();
        return;
      }
    }
    const selesaiIso = sekarangIso();
    const selesai = jamDariIso(selesaiIso);
    const target = data.sesi.find((s) => s.id === id);
    if (target) {
      const holdsSaatIni = target.holds.map((h) => (h.selesaiIso ? h : { ...h, selesaiIso, selesai }));
      const durasiSaatIni = durasiKerja({ ...target, holds: holdsSaatIni }, selesaiIso);
      if (lewatWaktu(target, durasiSaatIni) && !alasanLewat) {
        setPesan(`Sesi ini lewat dari target waktu ${formatAngka(targetWaktu(target))} menit ${teksDasarTarget(target)}. Isi alasan kenapa lewat dari waktunya.`);
        gambar();
        return;
      }
    }
    data.sesi = data.sesi.map((s) => {
      if (s.id !== id) return s;
      const holds = s.holds.map((h, i) =>
        i === s.holds.length - 1 && !h.selesaiIso ? { ...h, selesaiIso, selesai } : h
      );
      const ditutup = { ...s, holds };
      const durasi = durasiKerja(ditutup, selesaiIso);
      if (tim === "Packing") {
        const packingItems = daftarItemPackingUi().map((item) => ({
          label: item.label,
          jumlahPack: String(item.jumlahPack),
          isiPerPack: String(item.isiPerPack),
          totalPcs: String(item.totalPcs),
          keterangan: item.keterangan,
        }));
        const totalPack = totalPackItem(packingItems);
        const hasil = totalPcsItem(packingItems);
        return {
          ...ditutup,
          selesaiIso,
          selesai,
          durasiMenit: durasi,
          packingItems,
          jumlahPack: String(totalPack),
          isiPerPack: packingItems.length === 1 ? packingItems[0].isiPerPack : "",
          qtyPacking: String(hasil),
          totalPcs: String(hasil),
          insheetPack: String(insheetPackNilai),
          insheetIsiPerPack: String(insheetIsiNilai),
          insheetQty: String(insheetPackNilai * insheetIsiNilai),
          qty: String(hasil),
          qtyBagus: "",
          qtyReject: "",
          alasanLewat: lewatWaktu(ditutup, durasi) ? alasanLewat : "",
          status: "selesai",
          updatedAt: selesaiIso,
        };
      }
      return {
        ...ditutup,
        selesaiIso,
        selesai,
        durasiMenit: durasi,
        qtyBagus: String(angka(bagus)),
        qtyReject: String(angka(reject)),
        qty: String(angka(bagus) + angka(reject)),
        alasanLewat: lewatWaktu(ditutup, durasi) ? alasanLewat : "",
        status: "selesai",
        updatedAt: selesaiIso,
      };
    });
    const lamaHold = target ? menitHold(target.holds, selesaiIso) : 0;
    const itemSelesai = daftarItemPackingUi();
    const hasilPack = totalPcsItem(itemSelesai);
    const totalPackSelesai = totalPackItem(itemSelesai);
    const hasilInsheet = insheetPackNilai * insheetIsiNilai;
    const catatanInsheet = insheetPackNilai > 0
      ? ` Insheet: ${formatAngka(insheetPackNilai)} pack × ${formatAngka(insheetIsiNilai)} = ${formatAngka(hasilInsheet)}.`
      : " Insheet: tidak ada.";
    const catatan = target
      ? tim === "Packing"
        ? `Selesai pukul ${selesai}: ${target.nama}, NS ${tampilNs(target.ns)}, Total ${formatAngka(totalPackSelesai)} Pack (${formatAngka(hasilPack)} Pcs).${catatanInsheet} Durasi kerja ${formatAngka(durasiKerja({ ...target, holds: target.holds.map((h) => (h.selesaiIso ? h : { ...h, selesaiIso, selesai })) }, selesaiIso))} menit, waktu hold ${formatAngka(lamaHold)} menit tidak dihitung. Input ini sudah hilang dari daftar Packing dan tetap tercatat di Dashboard Rekap.${data.sesi.some((s) => s.tim === "QC" && s.status === "selesai" && nsKunci(s.ns) === nsKunci(target.ns)) ? " QC dan Packing sudah selesai, jadi No NS ini masuk ke Ready Kirim." : " No NS ini belum masuk Ready Kirim karena Input QC belum selesai."}`
        : `Selesai pukul ${selesai}: ${target.nama}, NS ${tampilNs(target.ns)}, qty bagus ${formatAngka(angka(bagus))} pcs, qty reject ${formatAngka(angka(reject))} pcs. Durasi kerja ${formatAngka(durasiKerja({ ...target, holds: target.holds.map((h) => (h.selesaiIso ? h : { ...h, selesaiIso, selesai })) }, selesaiIso))} menit, waktu hold ${formatAngka(lamaHold)} menit tidak dihitung. Input ini sudah hilang dari daftar ${tim} dan tetap tercatat di Dashboard Rekap.${data.sesi.some((s) => s.tim === "Packing" && s.status === "selesai" && nsKunci(s.ns) === nsKunci(target.ns)) ? " QC dan Packing sudah selesai, jadi No NS ini masuk ke Ready Kirim." : " No NS ini belum masuk Ready Kirim karena Input Packing belum selesai."}`
      : "Sesi selesai dan sudah masuk ke Dashboard Rekap.";
    if (tim === "QC") {
      ui.qcPesan = catatan;
      ui.qcDitutup = "";
      ui.qcBagus = "";
      ui.qcReject = "";
      ui.qcAlasanLewat = "";
      ui.qcPesanSelesai = "";
    } else {
      ui.pkPesan = catatan;
      ui.pkDitutup = "";
      resetBarisPacking();
      ui.pkInsheetPack = "";
      ui.pkInsheetIsi = "";
      ui.pkAlasanLewat = "";
      ui.pkPesanSelesai = "";
    }
    simpan();
    gambar();
  }

  async function hapusData() {
    const waktuReset = stempel();
    data = keadaanAwal();
    data.resetAt = waktuReset;
    data.orang = data.orang.map((o) => ({ ...o, updatedAt: waktuReset }));
    ui.konfirmasiHapus = false;
    ui.qcPesan = "";
    ui.pkPesan = "";
    ui.holdId = "";
    ui.qcDitutup = "";
    ui.pkDitutup = "";
    ui.nsDibuka = "";
    ui.masterNama = "";
    ui.masterPosisi = "";
    ui.masterPesan = "";
    ui.masterOk = "";
    ui.masterHapusId = "";
    await simpan();
    gambar();
  }

  function sesiAktifOrang(orang) {
    return data.sesi.find((s) => s.tim === orang.tim && anggotaSesi(s).some((nama) => namaSama(nama, orang.nama)) && (s.status === "berjalan" || s.status === "hold"));
  }

  function mintaHapusMaster(id) {
    const orang = data.orang.find((o) => o.id === id);
    ui.masterOk = "";
    if (!orang) {
      ui.masterPesan = "Nama itu sudah tidak ada di master data.";
      ui.masterHapusId = "";
      gambar();
      return;
    }
    if (sesiAktifOrang(orang)) {
      ui.masterHapusId = "";
      ui.masterPesan = `${orang.nama} masih punya sesi yang belum selesai. Selesaikan sesi itu dulu, baru nama ini bisa dihapus.`;
      gambar();
      return;
    }
    ui.masterPesan = "";
    ui.masterHapusId = id;
    gambar();
  }

  function batalHapusMaster() {
    ui.masterHapusId = "";
    gambar();
  }

  function hapusMaster() {
    const orang = data.orang.find((o) => o.id === ui.masterHapusId);
    ui.masterHapusId = "";
    ui.masterOk = "";
    if (!orang) {
      ui.masterPesan = "Nama itu sudah tidak ada di master data.";
      gambar();
      return;
    }
    if (sesiAktifOrang(orang)) {
      ui.masterPesan = `${orang.nama} masih punya sesi yang belum selesai. Selesaikan sesi itu dulu, baru nama ini bisa dihapus.`;
      gambar();
      return;
    }
    data.orang = data.orang.filter((o) => o.id !== orang.id);
    data.deletedOrangIds = Array.from(new Set([...(data.deletedOrangIds || []), orang.id]));
    ui.masterPesan = "";
    ui.masterOk = `${orang.nama} dihapus dari master data. Riwayat sesi yang sudah selesai tetap ada di Dashboard Rekap.`;
    simpan();
    gambar();
  }

  function orangUntukRekap() {
    const daftar = data.orang.map((o) => ({ ...o }));
    data.sesi.forEach((s) => {
      anggotaSesi(s).forEach((nama) => {
        if (!daftar.some((o) => o.tim === s.tim && namaSama(o.nama, nama))) {
          daftar.push({ id: `riwayat-${s.tim}-${nama}`, nama, tim: s.tim, absen: false });
        }
      });
    });
    return daftar;
  }

  function rekapOrang() {
    return orangUntukRekap()
      .filter((o) => !o.absen)
      .map((o) => {
        const milik = sesiHariDipilih().filter((s) => s.tim === o.tim && anggotaSesi(s).includes(o.nama));
        const selesai = milik.filter((s) => s.status === "selesai");
        const bagian = (s) => anggotaSesi(s).length;
        const menit = selesai.reduce((jumlah, s) => jumlah + (s.durasiMenit ?? 0), 0);
        const hold = milik.reduce((jumlah, s) => jumlah + holdSelesai(s), 0);
        const qty = selesai.reduce((jumlah, s) => jumlah + qtySesi(s) / bagian(s), 0);
        const bagus = selesai.reduce((jumlah, s) => jumlah + angka(s.qtyBagus) / bagian(s), 0);
        const reject = selesai.reduce((jumlah, s) => jumlah + angka(s.qtyReject) / bagian(s), 0);
        const pack = selesai.reduce((jumlah, s) => jumlah + angka(s.jumlahPack) / bagian(s), 0);
        const isiNilai = selesai.map((s) => angka(s.isiPerPack));
        const isiCampur = isiNilai.some((n) => n !== isiNilai[0]);
        const insheet = selesai.reduce((jumlah, s) => jumlah + qtyInsheet(s) / bagian(s), 0);
        const teksInsheetOrang = selesai.filter((s) => s.tim === "Packing").map((s) => teksInsheet(s)).join("; ");
        return {
          nama: o.nama,
          tim: o.tim,
          jumlahSesi: milik.length,
          selesai: selesai.length,
          berjalan: milik.filter((s) => s.status === "berjalan" || s.status === "hold").length,
          menit,
          hold,
          qty,
          bagus,
          reject,
          pack,
          isi: selesai.length ? isiNilai[0] : null,
          isiCampur,
          insheet,
          teksInsheetOrang,
          daftarNs: Array.from(new Set(milik.map((s) => tampilNs(s.ns)))).join(", "),
        };
      });
  }

  function sesiHariDipilih() {
    if (ui.rekapSemua) return data.sesi;
    const hari = tanggalDipilih();
    return data.sesi.filter((s) => tanggalSesi(s) === hari);
  }

  function sesiTampil() {
    return sesiHariDipilih().filter((s) => ui.filterTim === "Semua" || s.tim === ui.filterTim);
  }

  function rekapNs() {
    const grup = new Map();
    sesiTampil().forEach((s) => {
      const kunci = nsKunci(s.ns) || tampilNs(s.ns);
      const ada = grup.get(kunci) ?? {
        ns: tampilNs(s.ns),
        petugas: new Set(),
        qcBagus: 0,
        qcReject: 0,
        pkPack: 0,
        pkQty: 0,
        pkIsi: null,
        pkIsiCampur: false,
        adaQc: false,
        adaPk: false,
        sesi: [],
      };
      ada.sesi.push(s);
      anggotaSesi(s).forEach((n) => ada.petugas.add(n));
      if (s.tim === "QC") ada.adaQc = true;
      else ada.adaPk = true;
      if (s.status === "selesai") {
        if (s.tim === "QC") {
          ada.qcBagus += angka(s.qtyBagus);
          ada.qcReject += angka(s.qtyReject);
        } else {
          const isi = angka(s.isiPerPack);
          ada.pkPack += angka(s.jumlahPack);
          ada.pkQty += qtySesi(s);
          if (ada.pkIsi === null) ada.pkIsi = isi;
          else if (ada.pkIsi !== isi) ada.pkIsiCampur = true;
        }
      }
      grup.set(kunci, ada);
    });
    return Array.from(grup.values()).sort((a, b) => a.ns.localeCompare(b.ns));
  }

  function htmlSaklar(id, label, checked, aksi) {
    return `<label class="saklar"><input type="checkbox" data-aksi="${aksi}" data-id="${esc(id)}" ${checked ? "checked" : ""}><span class="rel"></span><span>${esc(label)}</span></label>`;
  }

  function htmlAbsen() {
    const qcHadir = hadir("QC");
    const pkHadir = hadir("Packing");
    const daftarMaster = [...data.orang].sort((a, b) => a.tim.localeCompare(b.tim) || a.nama.localeCompare(b.nama));
    return `
      <section class="bagian">
        <h2>Master Data Petugas</h2>
        <p class="caption">Admin IN memasukkan nama dan memilih posisi. Setelah disimpan, nama itu muncul di daftar absensi sesuai posisinya, dan bisa dipilih saat input jika hadir. Nama juga bisa dihapus dari daftar ini. Riwayat sesi yang sudah selesai tetap ada di Dashboard Rekap.</p>
        ${ui.masterPesan ? `<div class="callout warn"><strong>Belum bisa dilakukan</strong>${esc(ui.masterPesan)}</div>` : ""}
        ${ui.masterOk ? `<div class="callout ok"><strong>Master data tersimpan</strong>${esc(ui.masterOk)}</div>` : ""}
        <div class="grid-2">
          <div>
            <label class="field">Nama petugas</label>
            <input type="text" data-field="masterNama" value="${esc(ui.masterNama)}" placeholder="Tulis nama petugas" autocomplete="off">
          </div>
          <div>
            <label class="field">Posisi</label>
            <select data-field="masterPosisi">
              <option value="" ${ui.masterPosisi === "" ? "selected" : ""}>Pilih posisi</option>
              <option value="QC" ${ui.masterPosisi === "QC" ? "selected" : ""}>QC</option>
              <option value="Packing" ${ui.masterPosisi === "Packing" ? "selected" : ""}>Packing</option>
            </select>
          </div>
        </div>
        <div class="baris-tombol">
          <button class="btn utama" data-aksi="simpan-master">Simpan Master Data</button>
        </div>
        <div class="table-wrap" style="margin-top:14px">
          <table class="ringkas">
            <thead><tr><th>Nama</th><th>Posisi</th><th>Aksi</th></tr></thead>
            <tbody>
              ${daftarMaster.length === 0 ? `<tr><td colspan="3">Belum ada nama di master data.</td></tr>` : daftarMaster.map((o) => `<tr><td>${esc(o.nama)}</td><td>${esc(o.tim)}</td><td><button class="btn diam kecil" data-aksi="minta-hapus-master" data-id="${esc(o.id)}">Hapus</button></td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </section>
      <section class="bagian">
        <h2>Absensi Pagi</h2>
        <p class="caption">Setiap pagi admin menandai petugas QC dan Packing yang absen hari ini. Yang absen tidak muncul di pilihan nama saat input sesi.</p>
        ${data.absenTersimpan ? `<div class="callout ok"><strong>Absensi tersimpan</strong>Daftar absen hari ini sudah dicatat.</div>` : ""}
        ${!data.absenTersimpan && data.tanggalAbsen && data.tanggalAbsen !== hariIni() ? `<div class="callout warn"><strong>Absensi hari ini belum disimpan</strong>Tanggal sudah berganti. Tandai yang absen hari ini, lalu simpan.</div>` : ""}
        <div class="grid-2">
          <div class="kartu">
            <h3>Tim QC</h3>
            ${data.orang.filter((o) => o.tim === "QC").map((o) => htmlSaklar(o.id, `${o.nama}: ${o.absen ? "Absen" : "Hadir"}`, o.absen, "absen")).join("")}
            <p class="caption">Hadir: ${esc(qcHadir.map((o) => o.nama).join(", ") || "tidak ada")}. Absen: ${esc(absen("QC").map((o) => o.nama).join(", ") || "tidak ada")}.</p>
          </div>
          <div class="kartu">
            <h3>Tim Packing</h3>
            ${data.orang.filter((o) => o.tim === "Packing").map((o) => htmlSaklar(o.id, `${o.nama}: ${o.absen ? "Absen" : "Hadir"}`, o.absen, "absen")).join("")}
            <p class="caption">Hadir: ${esc(pkHadir.map((o) => o.nama).join(", ") || "tidak ada")}. Absen: ${esc(absen("Packing").map((o) => o.nama).join(", ") || "tidak ada")}.</p>
          </div>
        </div>
        <div class="baris-tombol">
          <button class="btn utama" data-aksi="simpan-absen">Simpan Absensi Hari Ini</button>
        </div>
      </section>
    `;
  }

  const BULAN_FORECAST = {
    Jan: 1, Feb: 2, Mar: 3, Apr: 4, Mei: 5, May: 5, Jun: 6,
    Jul: 7, Agu: 8, Aug: 8, Sep: 9, Okt: 10, Oct: 10, Nov: 11, Des: 12, Dec: 12,
  };

  function tanggalMasukYmd(teks) {
    const mentah = String(teks || "").trim();
    const iso = mentah.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/);
    if (iso && !/[A-Za-z]/.test(mentah.slice(0, 10))) {
      if (/T/.test(mentah)) return tanggalWib(mentah);
      return `${iso[1]}-${iso[2]}-${iso[3]}`;
    }
    const cocok = mentah.match(/(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})/);
    if (!cocok) return "";
    const bulan = BULAN_FORECAST[cocok[2][0].toUpperCase() + cocok[2].slice(1).toLowerCase()];
    if (!bulan) return "";
    return `${cocok[3]}-${String(bulan).padStart(2, "0")}-${String(cocok[1]).padStart(2, "0")}`;
  }

  function rapikanNoNs(nilai) {
    const rapat = String(nilai || "").trim().toUpperCase().replace(/[\s-]+/g, "");
    if (!rapat) return "";
    if (/^\d+$/.test(rapat)) return `NS${rapat}`;
    return rapat;
  }

  function nsKunci(nilai) {
    return rapikanNoNs(nilai).replace(/^NS/, "");
  }

  function tampilNs(nilai) {
    return rapikanNoNs(nilai) || String(nilai || "").trim();
  }

  function urlGambarForecast(item) {
    return String(item && item.imageUrl ? item.imageUrl : "").trim().replace(/ /g, "%20");
  }

  function teksQtyForecast(nilai) {
    const angkaQty = Number(nilai);
    if (!Number.isFinite(angkaQty) || angkaQty <= 0) return "-";
    return formatAngka(angkaQty);
  }

  function isianQtyForecast(nilai) {
    const angkaQty = Number(nilai);
    if (!Number.isFinite(angkaQty) || angkaQty <= 0) return "";
    return String(angkaQty);
  }

  function htmlFotoForecast(item, ukuran) {
    const url = urlGambarForecast(item);
    const kelas = ukuran === "besar" ? "foto-produk besar" : "foto-produk";
    if (!url) return `<span class="${kelas} kosong-foto" aria-hidden="true">Tanpa foto</span>`;
    return `
      <span class="${kelas}" data-aksi="lihat-gambar" data-url="${esc(url)}" role="button" tabindex="0" aria-label="Perbesar foto ${esc(item.noNs || "produk")}">
        <img src="${esc(url)}" alt="Foto ${esc(item.produk || item.noNs || "produk")}" loading="lazy" onerror="this.hidden=true;this.parentElement.classList.add('gagal')">
        <span class="foto-gagal">Tanpa foto</span>
      </span>
    `;
  }

  function daftarForecast() {
    const tersimpan = Array.isArray(ui.forecastTampil)
      ? ui.forecastTampil
      : (Array.isArray(data.forecastBarangMasuk) ? data.forecastBarangMasuk : []);
    if (tersimpan.length > 0) return tersimpan;
    return FORECAST_BAWAAN;
  }

  function tanggalForecast() {
    return ui.forecastTanggal || hariIni();
  }

  function forecastHariDipilih() {
    const cari = ui.forecastCari.trim().toLocaleLowerCase("id-ID");
    return daftarForecast().filter((item) => {
      if (!ui.forecastSemua && tanggalMasukYmd(item.tanggalMasuk) !== tanggalForecast()) return false;
      if (!cari) return true;
      const teks = `${tampilNs(item.noNs)} ${item.produk || ""} ${item.customer || ""}`.toLocaleLowerCase("id-ID");
      const kunciCari = nsKunci(cari);
      return teks.includes(cari) || (kunciCari && nsKunci(item.noNs).includes(kunciCari));
    });
  }

  function statusForecast(tim, noNs) {
    const kunci = nsKunci(noNs);
    const sesi = data.sesi.filter((s) => s.tim === tim && nsKunci(s.ns) === kunci);
    if (sesi.some((s) => s.status === "berjalan")) return "Jalan";
    if (sesi.some((s) => s.status === "hold")) return "Hold";
    if (sesi.some((s) => s.status === "selesai")) return "Selesai";
    return "";
  }

  function itemForecastDipilih(tim) {
    const ns = tim === "QC" ? ui.qcForecastNs : ui.pkForecastNs;
    if (!ns) return null;
    return daftarForecast().find((item) => nsKunci(item.noNs) === nsKunci(ns)) || null;
  }

  function pilihForecast(tim, noNs) {
    const item = daftarForecast().find((baris) => nsKunci(baris.noNs) === nsKunci(noNs));
    if (!item) return;
    if (tim === "QC") {
      ui.qcForecastNs = tampilNs(item.noNs);
      ui.qcNs = tampilNs(item.noNs);
      ui.qcQtyAwal = isianQtyForecast(item.qtyPo);
      ui.qcQtyMasuk = isianQtyForecast(item.qtyMasukGudang);
    } else {
      ui.pkForecastNs = tampilNs(item.noNs);
      ui.pkNs = tampilNs(item.noNs);
      ui.pkQtyAwal = isianQtyForecast(item.qtyPo);
      ui.pkQtyMasuk = isianQtyForecast(item.qtyMasukGudang);
    }
    gambar();
    fokusPetugas(tim);
  }

  function fokusPetugas(tim) {
    const prefix = tim === "QC" ? "qc" : "pk";
    const mode = tim === "QC" ? ui.qcMode : ui.pkMode;
    const target = mode === "bersama"
      ? document.querySelector(`[data-aksi="${prefix}-tim"]`)
      : document.querySelector(`[data-field="${prefix}Nama"]`);
    const gulir = document.getElementById(`pilih-petugas-${prefix}`) || target;
    if (gulir && typeof gulir.scrollIntoView === "function") {
      gulir.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
  }

  function batalForecast(tim) {
    if (tim === "QC") {
      ui.qcForecastNs = "";
      ui.qcNs = "";
      ui.qcQtyAwal = "";
      ui.qcQtyMasuk = "";
    } else {
      ui.pkForecastNs = "";
      ui.pkNs = "";
      ui.pkQtyAwal = "";
      ui.pkQtyMasuk = "";
    }
    gambar();
  }

  function htmlKartuBarangTerpilih(tim) {
    const item = itemForecastDipilih(tim);
    if (!item) return "";
    return `
      <div class="kartu-barang">
        ${htmlFotoForecast(item, "besar")}
        <div class="kartu-barang-isi">
          <div class="kartu-barang-atas">
            <strong>Kartu Barang Terpilih</strong>
            <button type="button" class="btn diam kecil" data-aksi="batal-forecast" data-tim="${tim}">Ganti / Input Manual</button>
          </div>
          <div class="kartu-barang-grid">
            <div><span>No NS</span><b>${esc(item.noNs)}</b></div>
            <div><span>Nama Produk</span><b>${esc(item.produk || "-")}</b></div>
            <div><span>Customer</span><b>${esc(item.customer || "-")}</b></div>
            <div><span>Sales</span><b>${esc(item.sales || "-")}</b></div>
            <div><span>Qty PO</span><b>${esc(teksQtyForecast(item.qtyPo))}</b></div>
            <div><span>Qty Masuk Gudang</span><b>${esc(teksQtyForecast(item.qtyMasukGudang))}</b></div>
            <div><span>Posisi Barang</span><b>${esc(item.posisiBarang || "-")}</b></div>
            <div><span>Target Kirim</span><b>${esc(item.targetKirim || "-")}</b></div>
          </div>
        </div>
      </div>
    `;
  }

  function htmlForecast(tim) {
    const hariAktif = tanggalForecast();
    const kemarin = geserTanggal(hariIni(), -1);
    const dipilih = tim === "QC" ? ui.qcForecastNs : ui.pkForecastNs;
    const itemDipilih = itemForecastDipilih(tim);
    const daftar = forecastHariDipilih();
    return `
      <section class="bagian forecast-blok">
        <div class="forecast-kepala">
          <h2>Forecast Barang Masuk</h2>
          <div class="kontrol-hari forecast-hari">
            <div class="seg kotak">
              <button type="button" class="${!ui.forecastSemua && hariAktif === hariIni() ? "aktif" : ""}" data-aksi="forecast-hari-ini">Hari ini</button>
              <button type="button" class="${!ui.forecastSemua && hariAktif === kemarin ? "aktif" : ""}" data-aksi="forecast-kemarin">Kemarin</button>
              <button type="button" class="${ui.forecastSemua ? "aktif" : ""}" data-aksi="forecast-semua">Semua</button>
            </div>
            <input type="date" data-field="forecastTanggal" value="${esc(hariAktif)}" aria-label="Pilih tanggal barang masuk">
          </div>
        </div>
        <input type="search" data-field="forecastCari" value="${esc(ui.forecastCari)}" placeholder="Cari No NS, nama produk, atau customer...">
        <div class="forecast-tabel">
          <div class="forecast-thead">
            <span>Foto / No NS / Produk</span>
            <span>Qty Masuk</span>
          </div>
          <div class="forecast-daftar">
            ${daftar.length === 0 ? `<p class="kosong">Tidak ada barang masuk pada pilihan ini.</p>` : daftar.map((item) => {
              const status = statusForecast(tim, item.noNs);
              const aktif = dipilih && nsKunci(dipilih) === nsKunci(item.noNs);
              return `
                <button type="button" class="forecast-item${aktif ? " aktif" : ""}" data-aksi="pilih-forecast" data-tim="${tim}" data-ns="${esc(item.noNs)}">
                  <div class="forecast-isi">
                    ${htmlFotoForecast(item, "kecil")}
                    <div class="forecast-teks">
                      <div class="forecast-atas">
                        <strong>${esc(item.noNs)}</strong>
                        ${status ? `<span class="pill ${status === "Selesai" ? "ok" : status === "Hold" ? "hold" : "jalan"}">${esc(status)}</span>` : ""}
                      </div>
                      <div class="forecast-produk">${esc(item.produk || "-")}</div>
                      <div class="forecast-meta">${esc(item.customer || "-")} · Qty PO ${esc(teksQtyForecast(item.qtyPo))}</div>
                      <div class="forecast-meta">${esc(item.posisiBarang || "-")} · ${esc(item.tanggalMasuk || "-")}</div>
                    </div>
                    <span class="badge-qty">${esc(teksQtyForecast(item.qtyMasukGudang))}${teksQtyForecast(item.qtyMasukGudang) === "-" ? "" : " Pcs"}</span>
                  </div>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      </section>
    `;
  }

  async function muatForecast() {
    if (modeMandiri()) return;
    try {
      const res = await fetch("/api/forecast?semua=1", { cache: "no-store" });
      if (!res.ok) return;
      const body = await res.json();
      if (body && body.ok && Array.isArray(body.forecastBarangMasuk)) {
        ui.forecastTampil = body.forecastBarangMasuk.length > 0 ? body.forecastBarangMasuk : FORECAST_BAWAAN;
        if (ui.tab === "qc" || ui.tab === "packing") gambar();
      }
    } catch {
      /* daftar tersimpan di state tetap dipakai */
    }
  }

  function htmlSesi(tim) {
    const daftarHadir = hadir(tim);
    const nama = tim === "QC" ? ui.qcNama : ui.pkNama;
    const ns = tim === "QC" ? ui.qcNs : ui.pkNs;
    const qtyAwal = tim === "QC" ? ui.qcQtyAwal : ui.pkQtyAwal;
    const qtyMasuk = tim === "QC" ? ui.qcQtyMasuk : ui.pkQtyMasuk;
    const kanban = tim === "QC" ? ui.qcKanban : ui.pkKanban;
    const pesan = tim === "QC" ? ui.qcPesan : ui.pkPesan;
    const namaAktif = daftarHadir.some((o) => o.nama === nama) ? nama : daftarHadir[0]?.nama ?? "";
    const berjalan = data.sesi.filter((s) => s.tim === tim && (s.status === "berjalan" || s.status === "hold"));
    const idDitutup = tim === "QC" ? ui.qcDitutup : ui.pkDitutup;
    const sesiDitutup = data.sesi.find((s) => s.id === idDitutup);
    const bagus = ui.qcBagus;
    const reject = ui.qcReject;
    const insheetPack = ui.pkInsheetPack;
    const insheetIsi = ui.pkInsheetIsi;
    const alasanLewat = tim === "QC" ? ui.qcAlasanLewat : ui.pkAlasanLewat;
    const pesanSelesai = tim === "QC" ? ui.qcPesanSelesai : ui.pkPesanSelesai;
    const sesiHold = data.sesi.find((s) => s.id === ui.holdId && s.tim === tim);
    const mode = tim === "QC" ? ui.qcMode : ui.pkMode;
    const timDipilih = (tim === "QC" ? ui.qcTim : ui.pkTim).filter((n) => daftarHadir.some((o) => o.nama === n));
    const prefix = tim === "QC" ? "qc" : "pk";

    let selesaiHtml = "";
    if (sesiDitutup) {
      const sekarang = sekarangIso();
      const holdsTampil = sesiDitutup.holds.map((h) => (h.selesaiIso ? h : { ...h, selesaiIso: sekarang }));
      const durasiTampil = durasiKerja({ ...sesiDitutup, holds: holdsTampil }, sekarang);
      const lewat = lewatWaktu(sesiDitutup, durasiTampil);
      selesaiHtml = `
        <section class="bagian">
          <h2>Selesaikan Sesi ${tim}</h2>
          <p class="caption">${esc(sesiDitutup.nama)}, NS ${esc(tampilNs(sesiDitutup.ns))}, mulai pukul ${esc(sesiDitutup.mulai)}. Isi hasil sebelum sesi ditutup.</p>
          ${pesanSelesai ? `<div class="callout warn"><strong>Belum bisa disimpan</strong>${esc(pesanSelesai)}</div>` : ""}
          ${tim === "Packing" ? `
          ${htmlDaftarBarisPacking()}
          <div class="baris-insheet">
            <span>Insheet</span>
            <input type="number" min="0" inputmode="decimal" data-field="pkInsheetPack" value="${esc(insheetPack)}" placeholder="berapa pack" aria-label="Berapa pack insheet">
            <input type="number" min="0" inputmode="decimal" data-field="pkInsheetIsi" value="${esc(insheetIsi)}" placeholder="1 pack-nya berapa" aria-label="Isi tiap pack insheet">
          </div>
          <div id="ringkas-packing">${teksRingkasPacking()}</div>
          <p>Qty PO ${formatAngka(qtyPoSesi(sesiDitutup))}. Qty masuk gudang ${formatAngka(qtyMasukSesi(sesiDitutup))}. Qty hasil packing dijumlahkan dari semua baris packing, terpisah dari insheet. Target waktu ${formatAngka(targetWaktu(sesiDitutup))} menit, dihitung dari qty masuk gudang: qty 1.000 = 20 menit dan berlaku kelipatan${jumlahOrangSesi(sesiDitutup) > 1 ? `, dibagi ${jumlahOrangSesi(sesiDitutup)} orang` : ""}. Kanban ${esc(sesiDitutup.kanban)} hanya dicatat dan tidak mengubah target waktu Packing.</p>
          ` : `
          <div class="grid-2">
            <div>
              <label class="field">Qty bagus (pcs)</label>
              <input type="number" min="0" inputmode="decimal" data-field="qcBagus" value="${esc(bagus)}" placeholder="Contoh: 485">
            </div>
            <div>
              <label class="field">Qty reject (pcs)</label>
              <input type="number" min="0" inputmode="decimal" data-field="qcReject" value="${esc(reject)}" placeholder="Contoh: 15, atau 0 jika tidak ada">
            </div>
          </div>
          <p>Qty PO ${formatAngka(qtyPoSesi(sesiDitutup))} lembar. Qty masuk gudang ${formatAngka(qtyMasukSesi(sesiDitutup))} lembar. Kanban ${esc(sesiDitutup.kanban)}, target waktu ${formatAngka(targetWaktu(sesiDitutup))} menit. Target QC dihitung kelipatan dari qty masuk gudang${jumlahOrangSesi(sesiDitutup) > 1 ? `, dibagi ${jumlahOrangSesi(sesiDitutup)} orang` : ""}.</p>
          `}
          ${lewat ? `
            <div class="callout warn"><strong>Lewat dari target waktu</strong>Durasi kerja sesi ini sudah melewati target waktu ${formatAngka(targetWaktu(sesiDitutup))} menit ${esc(teksDasarTarget(sesiDitutup))}. Alasan kenapa lewat dari waktunya wajib diisi.</div>
            <label class="field">Alasan lewat dari waktu (wajib)</label>
            <input type="text" data-field="${prefix}AlasanLewat" value="${esc(alasanLewat)}" placeholder="Tulis alasan kenapa lewat dari waktunya">
          ` : ""}
          <div class="grid-2" style="margin-top:14px">
            <button class="btn utama lebar" data-aksi="simpan-selesai" data-tim="${tim}">Simpan dan Selesai</button>
            <button class="btn diam lebar" data-aksi="batal-selesai" data-tim="${tim}">Batal</button>
          </div>
        </section>
      `;
    }

    return `
      ${htmlForecast(tim)}
      <section class="bagian">
        <h2>Input Sesi ${tim}</h2>
        <p class="caption">${tim === "Packing" ? "Pilih nama, isi No NS, Qty PO, dan Qty masuk gudang, lalu klik Mulai sebelum geser barang. Target waktu Packing dihitung dari Qty masuk gudang: qty 1.000 = 20 menit, dan berlaku kelipatan. Kalau dikerjakan bersama, target waktu juga dibagi jumlah orang. Warna kanban tetap dicatat, tetapi tidak mengubah target waktu Packing. Kalau dikerjakan berdua atau sebagai satu tim, pilih Bersama sebagai tim dan tandai semua petugas yang ikut. Hasil kerja bersama dibagi rata ke tiap orang. Saat Selesai, isi baris packing, tambah baris jika ada rincian lain, dan Insheet jika ada. Kalau durasi kerja lewat dari target, alasan lewat dari waktu wajib diisi. Kalau pekerjaan tertahan, klik Hold dan isi alasannya." : "Pilih nama, isi No NS, Qty PO, dan Qty masuk gudang, lalu klik Mulai sebelum geser barang. Target waktu QC mengikuti warna kanban dan berlaku kelipatan dari Qty masuk gudang. Contoh: Hijau dengan qty masuk gudang 500 lembar = 15 menit, Hijau dengan qty masuk gudang 2.000 lembar = 60 menit. Kalau dikerjakan bersama, target waktu juga dibagi jumlah orang. Kalau dikerjakan berdua atau sebagai satu tim, pilih Bersama sebagai tim dan tandai semua petugas yang ikut. Hasil kerja bersama dibagi rata ke tiap orang. Qty bagus dan qty reject diisi saat klik Selesai. Kalau durasi kerja lewat dari target, alasan lewat dari waktu wajib diisi. Kalau pekerjaan tertahan, klik Hold dan isi alasannya."}</p>
        ${pesan ? `<div class="callout info"><strong>Catatan</strong>${esc(pesan)}</div>` : ""}
        ${htmlKartuBarangTerpilih(tim)}
        ${daftarHadir.length === 0 ? `<p>Semua petugas ${tim} tercatat absen hari ini.</p>` : `
          <div class="grid-2">
            <div class="kartu" id="pilih-petugas-${prefix}">
              <div class="seg kotak">
                <button class="${mode === "sendiri" ? "aktif" : ""}" data-aksi="mode" data-tim="${tim}" data-nilai="sendiri">Dikerjakan sendiri</button>
                <button class="${mode === "bersama" ? "aktif" : ""}" data-aksi="mode" data-tim="${tim}" data-nilai="bersama">Bersama sebagai tim</button>
              </div>
              ${mode === "sendiri" ? `
                <label class="field">Pilih Petugas (Nama ${tim === "QC" ? "QC" : "Packing"})</label>
                <select data-field="${prefix}Nama">
                  ${daftarHadir.map((o) => `<option value="${esc(o.nama)}" ${o.nama === namaAktif ? "selected" : ""}>${esc(o.nama)}</option>`).join("")}
                </select>
              ` : `
                <p>Pilih petugas ${tim} yang bekerja bersama:</p>
                ${daftarHadir.map((o) => htmlSaklar(o.nama, o.nama, timDipilih.includes(o.nama), tim === "QC" ? "qc-tim" : "pk-tim")).join("")}
              `}
              <label class="field">No NS</label>
              <input type="text" data-field="${prefix}Ns" value="${esc(ns)}" placeholder="Contoh: NS148466" autocomplete="off">
              <label class="field">Qty PO${tim === "Packing" ? "" : " (lembar)"}</label>
              <input type="number" min="0" inputmode="decimal" data-field="${prefix}QtyAwal" value="${esc(qtyAwal)}" placeholder="Contoh: 1000">
              <label class="field">Qty masuk gudang${tim === "Packing" ? "" : " (lembar)"}</label>
              <input type="number" min="0" inputmode="decimal" data-field="${prefix}QtyMasuk" value="${esc(qtyMasuk)}" placeholder="Contoh: 980">
              <label class="field">Warna kanban</label>
              <select data-field="${prefix}Kanban">
                ${DATA_KANBAN.map((k) => `<option value="${k.warna}" ${k.warna === kanban ? "selected" : ""}>${k.warna}</option>`).join("")}
              </select>
              ${tim === "Packing" ? `<p class="caption">Warna kanban Packing hanya dicatat. Target waktu Packing mengikuti Qty masuk gudang, bukan warna kanban.</p>` : `<p class="caption">Target waktu QC mengikuti warna kanban dan Qty masuk gudang.</p>`}
            </div>
            <div class="kartu">
              <div class="props">
                <div><span>Mulai dihitung</span><span>Saat klik Mulai, sebelum geser barang</span></div>
                <div><span>Selesai dihitung</span><span>${tim === "Packing" ? "Saat klik Selesai, setelah isi Packing 1 dan Insheet jika ada" : "Saat klik Selesai, setelah isi qty bagus dan qty reject"}</span></div>
                <div><span>Hold</span><span>Alasan wajib diisi, dan perhitungan waktu berhenti selama hold</span></div>
                <div><span>Durasi kerja</span><span>Dari Mulai sampai Selesai, dikurangi lama hold</span></div>
                <div><span>Kerja bersama</span><span>Satu input untuk tim, hasil qty dibagi rata ke tiap anggota, dan target waktu juga dibagi jumlah orang</span></div>
                <div><span>Setelah selesai</span><span>Input hilang dari daftar ${tim} dan tersimpan di Dashboard Rekap</span></div>
              </div>
              <div class="baris-tombol">
                <button class="btn utama" data-aksi="mulai" data-tim="${tim}">Mulai</button>
              </div>
            </div>
          </div>
        `}
      </section>
      ${sesiHold ? `
        <section class="bagian">
          <h2>Hold Sesi ${tim}</h2>
          <p class="caption">${esc(sesiHold.nama)}, NS ${esc(tampilNs(sesiHold.ns))}, Qty PO ${esc(teksQtyPo(sesiHold))}, Qty masuk gudang ${esc(teksQtyMasuk(sesiHold))}, mulai pukul ${esc(sesiHold.mulai)}. Alasan hold wajib diisi.</p>
          ${ui.holdPesan ? `<div class="callout warn"><strong>Belum bisa disimpan</strong>${esc(ui.holdPesan)}</div>` : ""}
          <label class="field">Alasan hold</label>
          <input type="text" data-field="holdAlasan" value="${esc(ui.holdAlasan)}" placeholder="Tulis alasan hold">
          <div class="grid-2" style="margin-top:14px">
            <button class="btn utama lebar" data-aksi="simpan-hold">Simpan Hold</button>
            <button class="btn diam lebar" data-aksi="batal-hold">Batal</button>
          </div>
        </section>
      ` : ""}
      ${selesaiHtml}
      <section class="bagian">
        <h2>Sesi ${tim} yang Belum Selesai</h2>
        <p class="caption">Sesi yang sedang berjalan dan yang sedang di-hold tetap tampil di sini. Kalau sesi di-hold, petugas bisa mulai barang lain. Sesi hold baru bisa dilanjutkan setelah sesi yang sedang berjalan diselesaikan atau di-hold. Setelah diklik Selesai dan qty disimpan, barisnya hilang dari daftar ini dan pindah ke Dashboard Rekap.</p>
        ${berjalan.length === 0 ? `<p class="kosong">Tidak ada sesi ${tim} yang belum selesai.</p>` : `
          <div class="table-wrap">
            <table>
              <thead><tr><th>Nama</th><th>No NS</th><th class="angka">Qty PO</th><th class="angka">Qty masuk gudang</th><th>Mulai</th><th>Status</th><th>Alasan Hold</th><th>Aksi</th></tr></thead>
              <tbody>
                ${berjalan.map((s) => `
                  <tr>
                    <td>${esc(kerjaBersama(s) ? `${s.nama} (kerja bersama)` : s.nama)}</td>
                    <td>${esc(tampilNs(s.ns))}</td>
                    <td class="angka">${esc(teksQtyPo(s))}</td>
                    <td class="angka">${esc(teksQtyMasuk(s))}</td>
                    <td>${esc(teksMulaiAktif(s))}</td>
                    <td>${s.status === "hold" ? `<span class="pill hold">Hold, waktu berhenti</span>` : `<span class="pill jalan">Berjalan</span>`}</td>
                    <td>${esc(alasanHold(s))}</td>
                    <td>
                      <div class="aksi">
                        ${s.status === "hold"
                          ? `<button class="btn utama kecil" data-aksi="lanjut" data-id="${esc(s.id)}">Lanjutkan</button>`
                          : `<button class="btn diam kecil" data-aksi="hold" data-id="${esc(s.id)}">Hold</button>`}
                        <button class="btn utama kecil" data-aksi="selesai" data-tim="${tim}" data-id="${esc(s.id)}">Selesai</button>
                      </div>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `}
      </section>
    `;
  }

  function teksQtyPoMasuk(sesi) {
    const unik = [];
    (sesi || []).forEach((s) => {
      const teks = `${formatAngka(qtyPoSesi(s))} / ${formatAngka(qtyMasukSesi(s))}`;
      if (!unik.includes(teks)) unik.push(teks);
    });
    return unik.join(" · ") || "-";
  }

  function badgeStatusDaftar(sesi) {
    const daftar = sesi || [];
    const badge = [];
    if (daftar.some((s) => s.status === "berjalan")) badge.push(`<span class="pill jalan">Jalan</span>`);
    if (daftar.some((s) => s.status === "hold")) badge.push(`<span class="pill hold">Hold</span>`);
    if (daftar.length > 0 && daftar.every((s) => s.status === "selesai")) badge.push(`<span class="pill ok">Selesai</span>`);
    if (daftar.some((s) => s.status === "selesai" && lewatWaktu(s, s.durasiMenit))) badge.push(`<span class="pill bahaya">Lewat target</span>`);
    if (daftar.some((s) => qtyKurang(s) > 0)) badge.push(`<span class="pill bahaya">Kurang qty</span>`);
    return badge.join("") || "-";
  }

  function hasilQcNs(r) {
    if (!r.adaQc) return "-";
    const selesai = r.sesi.some((s) => s.tim === "QC" && s.status === "selesai");
    if (!selesai) return "Belum selesai";
    return `${formatAngka(r.qcBagus)} bagus · ${formatAngka(r.qcReject)} reject`;
  }

  function hasilPackingNs(r) {
    if (!r.adaPk) return "-";
    const selesai = r.sesi.filter((s) => s.tim === "Packing" && s.status === "selesai");
    if (selesai.length === 0) return "Belum selesai";
    const insheet = selesai.reduce((jumlah, s) => jumlah + qtyInsheet(s), 0);
    const utama = `Total ${formatAngka(r.pkPack)} Pack (${formatAngka(r.pkQty)} Pcs)`;
    return insheet > 0 ? `${esc(utama)}<div class="catatan-kecil">Insheet ${formatAngka(insheet)}</div>` : esc(utama);
  }

  function htmlDetailNs(sesi) {
    return `
      <div class="detail-ns">
        ${sesi.map((s) => {
          const kurang = qtyKurang(s);
          const lewat = s.status === "selesai" && lewatWaktu(s, s.durasiMenit);
          const hasil = s.status !== "selesai"
            ? "Belum selesai"
            : s.tim === "QC"
              ? `${formatAngka(angka(s.qtyBagus))} bagus · ${formatAngka(angka(s.qtyReject))} reject`
              : "";
          const hasilPacking = s.tim === "Packing" && s.status === "selesai"
            ? htmlHasilPacking(daftarItemPackingSesi(s), teksInsheet(s))
            : "";
          return `
            <article class="detail-sesi">
              <div class="detail-atas">
                <strong>${esc(kerjaBersama(s) ? `${s.nama} · kerja bersama` : s.nama)}</strong>
                <span>${esc(s.tim)}</span>
                ${badgeStatusDaftar([s])}
              </div>
              <div class="detail-grid">
                <div><span>Qty PO / Masuk</span><b>${esc(teksQtyPo(s))} / ${esc(teksQtyMasuk(s))}</b></div>
                <div><span>Waktu</span><b>${esc(s.mulai || "-")}–${esc(s.selesai || "...")}</b></div>
                <div><span>Durasi / Target</span><b>${s.durasiMenit === null || s.durasiMenit === undefined ? "-" : `${formatAngka(s.durasiMenit)} mnt`} / ${formatAngka(targetWaktu(s))} mnt</b></div>
                ${s.tim === "QC" ? `<div><span>Hasil</span><b>${esc(hasil)}</b></div>` : s.status !== "selesai" ? `<div><span>Hasil</span><b>Belum selesai</b></div>` : ""}
                <div><span>Kanban</span><b>${esc(s.kanban || "-")}</b></div>
                <div><span>Hold</span><b>${formatAngka(holdSelesai(s))} mnt${alasanHold(s) !== "-" ? ` · ${esc(alasanHold(s))}` : ""}</b></div>
                ${kurang > 0 ? `<div><span>Kurang qty</span><b>${formatAngka(kurang)}</b></div>` : ""}
                ${lewat ? `<div><span>Alasan lewat target</span><b>${esc(s.alasanLewat || "-")}</b></div>` : ""}
              </div>
              ${hasilPacking}
            </article>
          `;
        }).join("")}
      </div>
    `;
  }

  function htmlKontrolRekap() {
    const hariAktif = tanggalDipilih();
    const hariIniYmd = hariIni();
    const kemarin = geserTanggal(hariIniYmd, -1);
    return `
      <section class="bagian rekap-atas">
        <div class="kontrol-hari">
          <div class="seg kotak">
            <button class="${!ui.rekapSemua && hariAktif === hariIniYmd ? "aktif" : ""}" data-aksi="rekap-hari-ini">Hari ini</button>
            <button class="${!ui.rekapSemua && hariAktif === kemarin ? "aktif" : ""}" data-aksi="rekap-kemarin">Kemarin</button>
            <button class="${ui.rekapSemua ? "aktif" : ""}" data-aksi="rekap-semua">Semua</button>
          </div>
          <div class="pilih-tanggal">
            <button type="button" class="btn diam kecil" data-aksi="rekap-mundur" aria-label="Hari sebelumnya">‹</button>
            <input type="date" data-field="rekapTanggal" value="${esc(hariAktif)}" aria-label="Pilih tanggal rekap">
            <button type="button" class="btn diam kecil" data-aksi="rekap-maju" aria-label="Hari berikutnya">›</button>
          </div>
          <div class="seg kotak">
            <button class="${ui.filterTim === "Semua" ? "aktif" : ""}" data-aksi="filter" data-nilai="Semua">Semua tim</button>
            <button class="${ui.filterTim === "QC" ? "aktif" : ""}" data-aksi="filter" data-nilai="QC">QC</button>
            <button class="${ui.filterTim === "Packing" ? "aktif" : ""}" data-aksi="filter" data-nilai="Packing">Packing</button>
          </div>
        </div>
      </section>
    `;
  }

  function forecastUntukNs(ns) {
    return daftarForecast().find((item) => nsKunci(item.noNs) === nsKunci(ns)) || null;
  }

  function sesiSelesaiTerakhir(daftar) {
    return [...(daftar || [])].sort((a, b) => String(b.selesaiIso || "").localeCompare(String(a.selesaiIso || "")))[0] || null;
  }

  function teksWaktuSelesai(sesi) {
    if (!sesi) return "-";
    const hari = tanggalWib(sesi.selesaiIso);
    const jam = jamWib(sesi.selesaiIso) || sesi.selesai || "";
    if (hari && hari !== hariIni()) return `${teksTanggalPendek(hari)} · ${jam}`;
    return jam || "-";
  }

  function tanggalReadyDipilih() {
    return ui.readyTanggal || hariIni();
  }

  function simpanPilihanReady() {
    sessionStorage.setItem("qc-packing-ready-semua", ui.readySemua ? "1" : "0");
    sessionStorage.setItem("qc-packing-ready-tanggal", tanggalReadyDipilih());
  }

  function pilihHariReady(ymd) {
    ui.readySemua = false;
    ui.readyTanggal = ymd || hariIni();
    simpanPilihanReady();
    gambar();
  }

  function daftarReadyKirim() {
    const grup = new Map();
    data.sesi.forEach((s) => {
      if (s.status !== "selesai" || (s.tim !== "QC" && s.tim !== "Packing")) return;
      const kunci = nsKunci(s.ns) || tampilNs(s.ns);
      if (!kunci) return;
      const ada = grup.get(kunci) || { ns: tampilNs(s.ns), qc: [], packing: [] };
      if (s.tim === "QC") ada.qc.push(s);
      else ada.packing.push(s);
      grup.set(kunci, ada);
    });
    return Array.from(grup.values())
      .filter((baris) => baris.qc.length > 0 && baris.packing.length > 0)
      .map((baris) => {
        const forecast = forecastUntukNs(baris.ns);
        const sumber = [...baris.qc, ...baris.packing];
        const ambil = (kunci) => sumber.map((s) => s[kunci]).find((nilai) => String(nilai || "").trim()) || (forecast && forecast[kunci]) || "";
        const selesaiQc = sesiSelesaiTerakhir(baris.qc);
        const selesaiPacking = sesiSelesaiTerakhir(baris.packing);
        const acuanIso = [selesaiQc && selesaiQc.selesaiIso, selesaiPacking && selesaiPacking.selesaiIso].filter(Boolean).sort().pop() || "";
        const itemPacking = baris.packing.flatMap((s) => daftarItemPackingSesi(s));
        return {
          ns: baris.ns,
          produk: ambil("produk"),
          customer: ambil("customer"),
          sales: ambil("sales"),
          imageUrl: ambil("imageUrl") || (forecast ? urlGambarForecast(forecast) : ""),
          nomorPo: (forecast && (forecast.nomorPo || forecast.noPo || forecast.nomor_po || forecast.no_po || forecast.po)) || "",
          qcBagus: baris.qc.reduce((jumlah, s) => jumlah + angka(s.qtyBagus), 0),
          qcReject: baris.qc.reduce((jumlah, s) => jumlah + angka(s.qtyReject), 0),
          petugasQc: Array.from(new Set(baris.qc.flatMap((s) => anggotaSesi(s)))).join(", "),
          selesaiQc,
          petugasPacking: Array.from(new Set(baris.packing.flatMap((s) => anggotaSesi(s)))).join(", "),
          selesaiPacking,
          itemPacking,
          totalPack: totalPackItem(itemPacking),
          totalPcs: totalPcsItem(itemPacking),
          insheetTeks: baris.packing.map((s) => teksInsheet(s)).filter((teks) => teks && teks !== "-" && teks !== "Insheet: tidak ada").join(" · "),
          tanggal: tanggalWib(acuanIso),
          urut: acuanIso,
        };
      }).sort((a, b) => String(b.urut).localeCompare(String(a.urut)) || a.ns.localeCompare(b.ns));
  }

  function readyDasar() {
    const hari = tanggalReadyDipilih();
    const cari = ui.readyCari.trim().toLocaleLowerCase("id-ID");
    const kunciCari = nsKunci(cari);
    return daftarReadyKirim().filter((baris) => {
      if (!ui.readySemua && baris.tanggal !== hari) return false;
      if (!cari) return true;
      const teks = `${baris.ns} ${baris.produk} ${baris.customer} ${baris.sales}`.toLocaleLowerCase("id-ID");
      return teks.includes(cari) || (kunciCari && nsKunci(baris.ns).includes(kunciCari));
    });
  }

  function readyTampil() {
    return readyDasar();
  }

  function teksRincianPacking(baris) {
    if (!baris.itemPacking.length) return "";
    const rincian = baris.itemPacking.map((item) => `${formatAngka(item.jumlahPack)} pack x ${formatAngka(item.isiPerPack)} = ${formatAngka(item.totalPcs)}${item.keterangan ? ` (${item.keterangan})` : ""}`).join("; ");
    return baris.insheetTeks ? `${rincian}; ${baris.insheetTeks}` : rincian;
  }

  function eksporReadyCsv() {
    const baris = readyTampil();
    const kepala = ["No NS", "Produk", "Customer", "Sales", "Qty Bagus", "Qty Reject", "Petugas QC", "Selesai QC", "Jumlah Pack", "Total Pcs", "Rincian Packing", "Petugas Packing", "Selesai Packing", "Status"];
    const isi = [kepala, ...baris.map((item) => [
      item.ns,
      item.produk,
      item.customer,
      item.sales,
      item.selesaiQc ? item.qcBagus : "",
      item.selesaiQc ? item.qcReject : "",
      item.petugasQc,
      item.selesaiQc ? teksWaktuSelesai(item.selesaiQc) : "",
      item.selesaiPacking ? item.totalPack : "",
      item.selesaiPacking ? item.totalPcs : "",
      teksRincianPacking(item),
      item.petugasPacking,
      item.selesaiPacking ? teksWaktuSelesai(item.selesaiPacking) : "",
      "Ready Kirim",
    ])];
    const csv = `\uFEFF${isi.map((kolom) => kolom.map((sel) => `"${String(sel ?? "").replace(/"/g, '""')}"`).join(",")).join("\n")}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement("a");
    const hari = ui.readySemua ? "semua" : tanggalReadyDipilih();
    tautan.href = url;
    tautan.download = `ready-kirim-${hari}.csv`;
    document.body.appendChild(tautan);
    tautan.click();
    tautan.remove();
    URL.revokeObjectURL(url);
  }

  function htmlReadyKirim() {
    const hariAktif = tanggalReadyDipilih();
    const hariIniYmd = hariIni();
    const kemarin = geserTanggal(hariIniYmd, -1);
    const baris = readyTampil();
    const totalPack = baris.reduce((jumlah, item) => jumlah + item.totalPack, 0);
    const judulHari = ui.readySemua ? "Semua hari" : teksTanggal(hariAktif, false);
    return `
      <section class="bagian rekap-atas">
        <div class="ready-filter">
          <div class="seg kotak">
            <button class="${!ui.readySemua && hariAktif === hariIniYmd ? "aktif" : ""}" data-aksi="ready-hari-ini">Hari ini</button>
            <button class="${!ui.readySemua && hariAktif === kemarin ? "aktif" : ""}" data-aksi="ready-kemarin">Kemarin</button>
            <button class="${ui.readySemua ? "aktif" : ""}" data-aksi="ready-semua">Semua</button>
          </div>
          <input type="date" data-field="readyTanggal" value="${esc(hariAktif)}" aria-label="Pilih tanggal Ready Kirim">
          <input type="search" data-field="readyCari" value="${esc(ui.readyCari)}" placeholder="Cari No NS, produk, atau customer" aria-label="Cari Ready Kirim">
          <button type="button" class="btn utama kecil" data-aksi="ready-ekspor">Export CSV</button>
        </div>
      </section>
      <section class="bagian rekap-ringkas-bagian">
        <h2>Ready Kirim</h2>
        <p class="caption">No NS masuk ke daftar ini hanya setelah Input QC dan Input Packing sama-sama selesai. Barang yang baru selesai salah satunya belum tampil di sini. Hasil QC dan Packing tetap tercatat di Dashboard Rekap.</p>
        <div class="grid-2 rekap-angka">
          <div class="metric"><div class="nilai">${baris.length}</div><div class="nama">NS Ready Kirim</div></div>
          <div class="metric"><div class="nilai">${formatAngka(totalPack)}</div><div class="nama">Pack siap kirim</div></div>
        </div>
        ${baris.length === 0 ? `<p class="kosong">Belum ada barang yang selesai QC dan Packing pada ${esc(judulHari)}.</p>` : `
          <div class="table-wrap">
            <table class="ready-kirim">
              <thead>
                <tr>
                  <th>Produk & NS</th>
                  <th>Hasil QC</th>
                  <th>Hasil Packing</th>
                  <th>Pengiriman</th>
                </tr>
              </thead>
              <tbody>
                ${baris.map((item) => `
                  <tr>
                    <td data-label="Produk & NS">
                      <div class="ready-produk">
                        ${htmlFotoForecast({ noNs: item.ns, produk: item.produk, imageUrl: item.imageUrl })}
                        <div>
                          <strong>${esc(item.ns)}</strong>
                          <div>${esc(item.produk || "Produk belum tercatat")}</div>
                          <div class="catatan-kecil">${esc(item.customer || "-")}${item.sales ? ` · ${esc(item.sales)}` : ""}</div>
                        </div>
                      </div>
                    </td>
                    <td data-label="Hasil QC">
                      <div><b>${esc(formatAngka(item.qcBagus))}</b> bagus · <b>${esc(formatAngka(item.qcReject))}</b> reject</div>
                      <div class="catatan-kecil">${esc(item.petugasQc || "-")}</div>
                      <div class="catatan-kecil">Selesai ${esc(teksWaktuSelesai(item.selesaiQc))}</div>
                    </td>
                    <td data-label="Hasil Packing">
                      ${htmlHasilPacking(item.itemPacking, item.insheetTeks)}
                      <div class="catatan-kecil">${esc(item.petugasPacking || "-")}</div>
                      <div class="catatan-kecil">Selesai ${esc(teksWaktuSelesai(item.selesaiPacking))}</div>
                    </td>
                    <td data-label="Pengiriman">
                      ${badgePengiriman(item.ns)}
                      <button type="button" class="btn diam kecil" data-aksi="atur-pengiriman" data-ns="${esc(item.ns)}">Atur Pengiriman</button>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `}
      </section>
    `;
  }

  function daftarPengiriman() {
    if (!Array.isArray(data.pengiriman)) data.pengiriman = [];
    return data.pengiriman;
  }

  function cariPengiriman(ns) {
    const kunci = nsKunci(ns);
    return daftarPengiriman().find((item) => nsKunci(item.noNs) === kunci || item.id === kunci) || null;
  }

  function sjTerbit(catatan) {
    return Boolean(catatan && catatan.requestSales && String(catatan.noSuratJalan || "").trim());
  }

  function requestSalesAktif(catatan) {
    return Boolean(catatan && catatan.requestSales);
  }

  function badgePengiriman(ns) {
    const catatan = cariPengiriman(ns);
    if (catatan && catatan.statusKirim === "terkirim" && sjTerbit(catatan)) return `<div class="badge-baris"><span class="pill ok">Terkirim</span></div>`;
    if (sjTerbit(catatan)) return `<div class="badge-baris"><span class="pill jalan">SJ Terbit</span></div>`;
    if (requestSalesAktif(catatan)) return `<div class="badge-baris"><span class="pill warn">Request Sales (Menunggu SJ)</span></div>`;
    return "";
  }

  function bukaAturPengiriman(ns) {
    const siap = daftarReadyKirim().find((item) => nsKunci(item.ns) === nsKunci(ns));
    if (!siap) return;
    const catatan = cariPengiriman(siap.ns);
    const forecast = forecastUntukNs(siap.ns);
    ui.aturNs = siap.ns;
    ui.aturRequest = Boolean(catatan && catatan.requestSales);
    ui.aturNamaSales = (catatan && catatan.namaRequestSales) || siap.sales || "";
    ui.aturSj = (catatan && catatan.noSuratJalan) || "";
    ui.aturPenerima = (catatan && (catatan.kontak1 || catatan.penerima)) || (forecast && forecast.penerima) || "";
    ui.aturHp1 = (catatan && catatan.noHp1) || "";
    ui.aturKontak2 = (catatan && catatan.kontak2) || "";
    ui.aturHp2 = (catatan && catatan.noHp2) || "";
    ui.aturAlamat = (catatan && catatan.alamatKirim) || "";
    ui.aturCatatanAlamat = (catatan && catatan.catatanAlamat) || "";
    ui.aturAnggaranPacking = catatan && catatan.anggaranPacking ? String(catatan.anggaranPacking) : "";
    ui.aturAnggaranKirim = catatan && catatan.anggaranKirim ? String(catatan.anggaranKirim) : "";
    ui.aturRealisasiOngkir = catatan && catatan.realisasiOngkir ? String(catatan.realisasiOngkir) : "";
    ui.aturPesan = "";
    gambar();
  }

  function bukaAnggaran(ns) {
    const siap = daftarReadyKirim().find((item) => nsKunci(item.ns) === nsKunci(ns));
    if (!siap) return;
    const catatan = cariPengiriman(siap.ns);
    ui.anggaranNs = siap.ns;
    ui.aturAnggaranPacking = catatan && catatan.anggaranPacking ? String(catatan.anggaranPacking) : "";
    ui.aturAnggaranKirim = catatan && catatan.anggaranKirim ? String(catatan.anggaranKirim) : "";
    ui.aturRealisasiOngkir = catatan && catatan.realisasiOngkir ? String(catatan.realisasiOngkir) : "";
    ui.aturPesan = "";
    gambar();
  }

  function tutupAnggaran() {
    ui.anggaranNs = "";
    ui.aturPesan = "";
    gambar();
  }

  function simpanAnggaran(ns) {
    const nomor = tampilNs(ns || ui.anggaranNs || ui.konfirmasiKirimNs);
    const catatan = cariPengiriman(nomor);
    if (!catatan || !daftarReadyKirim().some((item) => nsKunci(item.ns) === nsKunci(nomor))) {
      ui.aturPesan = "No NS ini belum Ready Kirim.";
      gambar();
      return false;
    }
    const sekarang = stempel();
    data.pengiriman = daftarPengiriman().map((item) => (
      item.id === catatan.id || nsKunci(item.noNs) === nsKunci(nomor)
        ? {
          ...item,
          anggaranPacking: angkaAnggaran(ui.aturAnggaranPacking),
          anggaranKirim: angkaAnggaran(ui.aturAnggaranKirim),
          realisasiOngkir: angkaAnggaran(ui.aturRealisasiOngkir),
          updatedAt: sekarang,
        }
        : item
    ));
    return true;
  }

  function tutupAturPengiriman() {
    ui.aturNs = "";
    ui.aturPesan = "";
    gambar();
  }

  function simpanAturPengiriman() {
    const ns = tampilNs(ui.aturNs);
    if (!ns || !daftarReadyKirim().some((item) => nsKunci(item.ns) === nsKunci(ns))) {
      ui.aturPesan = "No NS ini belum Ready Kirim.";
      gambar();
      return;
    }
    const requestSales = Boolean(ui.aturRequest);
    const noSuratJalan = String(ui.aturSj || "").trim();
    if (requestSales && !String(ui.aturNamaSales || "").trim()) {
      ui.aturPesan = "Isi nama Sales yang me-request.";
      gambar();
      return;
    }
    const sekarang = stempel();
    const lama = cariPengiriman(ns);
    const siap = requestSales && Boolean(noSuratJalan);
    const tetapTerkirim = Boolean(siap && lama && lama.statusKirim === "terkirim");
    const catatan = {
      id: nsKunci(ns),
      noNs: ns,
      requestSales,
      namaRequestSales: String(ui.aturNamaSales || "").trim(),
      noSuratJalan,
      penerima: String(ui.aturPenerima || "").trim(),
      kontak1: String(ui.aturPenerima || "").trim(),
      noHp1: String(ui.aturHp1 || "").trim(),
      kontak2: String(ui.aturKontak2 || "").trim(),
      noHp2: String(ui.aturHp2 || "").trim(),
      alamatKirim: String(ui.aturAlamat || "").trim(),
      catatanAlamat: String(ui.aturCatatanAlamat || "").trim(),
      anggaranPacking: angkaAnggaran(ui.aturAnggaranPacking),
      anggaranKirim: angkaAnggaran(ui.aturAnggaranKirim),
      realisasiOngkir: angkaAnggaran(ui.aturRealisasiOngkir),
      statusKirim: tetapTerkirim ? "terkirim" : (siap ? "siap" : ""),
      statusSj: !requestSales ? "" : (tetapTerkirim ? "terkirim" : (siap ? "terbit" : "perlu")),
      requestIso: requestSales ? ((lama && lama.requestIso) || sekarang) : "",
      siapIso: siap ? ((lama && lama.siapIso) || sekarang) : "",
      sjIso: noSuratJalan ? ((lama && lama.noSuratJalan === noSuratJalan && lama.sjIso) || sekarang) : "",
      terkirimIso: tetapTerkirim ? (lama.terkirimIso || sekarang) : "",
      updatedAt: sekarang,
      sumber: noSuratJalan ? ((lama && lama.sumber) || "manual") : "sales",
    };
    data.pengiriman = [...daftarPengiriman().filter((item) => item.id !== catatan.id && nsKunci(item.noNs) !== catatan.id), catatan];
    ui.aturNs = "";
    ui.aturPesan = "";
    simpan();
    gambar();
  }

  function bukaKonfirmasiKirim(ns) {
    const catatan = cariPengiriman(ns);
    if (!sjTerbit(catatan) || catatan.statusKirim === "terkirim") return;
    ui.konfirmasiKirimNs = tampilNs(ns);
    ui.aturAnggaranPacking = catatan.anggaranPacking ? String(catatan.anggaranPacking) : "";
    ui.aturAnggaranKirim = catatan.anggaranKirim ? String(catatan.anggaranKirim) : "";
    ui.aturRealisasiOngkir = catatan.realisasiOngkir ? String(catatan.realisasiOngkir) : "";
    ui.aturPesan = "";
    gambar();
  }

  function batalKonfirmasiKirim() {
    ui.konfirmasiKirimNs = "";
    ui.aturPesan = "";
    gambar();
  }

  function tandaiTerkirim(ns) {
    const catatan = cariPengiriman(ns);
    if (!sjTerbit(catatan) || catatan.statusKirim === "terkirim") return;
    if (!simpanAnggaran(ns)) return;
    const sekarang = stempel();
    data.pengiriman = daftarPengiriman().map((item) => (
      item.id === catatan.id || nsKunci(item.noNs) === nsKunci(ns)
        ? { ...item, statusKirim: "terkirim", statusSj: "terkirim", terkirimIso: sekarang, updatedAt: sekarang }
        : item
    ));
    ui.konfirmasiKirimNs = "";
    ui.aturPesan = "";
    simpan();
    gambar();
  }

  function tanggalKirimDipilih() {
    return ui.kirimTanggal || hariIni();
  }

  function simpanPilihanKirim() {
    sessionStorage.setItem("qc-packing-kirim-semua", ui.kirimSemua ? "1" : "0");
    sessionStorage.setItem("qc-packing-kirim-tanggal", tanggalKirimDipilih());
    sessionStorage.setItem("qc-packing-kirim-status", ui.kirimStatus);
  }

  function pilihHariKirim(ymd) {
    ui.kirimSemua = false;
    ui.kirimTanggal = ymd || hariIni();
    simpanPilihanKirim();
    gambar();
  }

  function daftarListPengiriman() {
    const siap = new Map(daftarReadyKirim().map((item) => [nsKunci(item.ns), item]));
    return daftarPengiriman()
      .filter((catatan) => requestSalesAktif(catatan) && siap.has(nsKunci(catatan.noNs)))
      .map((catatan) => {
        const barang = siap.get(nsKunci(catatan.noNs));
        const adaSj = Boolean(String(catatan.noSuratJalan || "").trim());
        const terkirim = catatan.statusKirim === "terkirim" && adaSj;
        const statusKirim = terkirim ? "terkirim" : (adaSj ? "siap" : "menunggu");
        const acuanIso = terkirim
          ? (catatan.terkirimIso || catatan.updatedAt)
          : (adaSj ? (catatan.siapIso || catatan.updatedAt) : (catatan.requestIso || catatan.updatedAt));
        return {
          ...barang,
          noSuratJalan: catatan.noSuratJalan || "",
          namaRequestSales: catatan.namaRequestSales || barang.sales || "",
          kontak1: catatan.kontak1 || catatan.penerima || "",
          noHp1: catatan.noHp1 || "",
          kontak2: catatan.kontak2 || "",
          noHp2: catatan.noHp2 || "",
          penerima: catatan.kontak1 || catatan.penerima || "",
          alamatKirim: catatan.alamatKirim || "",
          catatanAlamat: catatan.catatanAlamat || "",
          anggaranPacking: angkaAnggaran(catatan.anggaranPacking),
          anggaranKirim: angkaAnggaran(catatan.anggaranKirim),
          realisasiOngkir: angkaAnggaran(catatan.realisasiOngkir),
          statusKirim,
          statusSj: terkirim ? "terkirim" : (adaSj ? "terbit" : "perlu"),
          requestIso: catatan.requestIso || catatan.updatedAt || "",
          sjIso: catatan.sjIso || catatan.siapIso || "",
          terkirimIso: catatan.terkirimIso || "",
          tanggal: tanggalWib(catatan.requestIso || acuanIso),
          urut: acuanIso || "",
        };
      })
      .sort((a, b) => String(b.urut).localeCompare(String(a.urut)) || a.ns.localeCompare(b.ns));
  }

  function kirimDasar() {
    const hari = tanggalKirimDipilih();
    const cari = ui.kirimCari.trim().toLocaleLowerCase("id-ID");
    const kunciCari = nsKunci(cari);
    return daftarListPengiriman().filter((baris) => {
      if (!ui.kirimSemua && baris.tanggal !== hari) return false;
      if (!cari) return true;
      const teks = `${baris.noSuratJalan} ${baris.ns} ${baris.namaRequestSales} ${baris.sales} ${baris.customer} ${baris.produk} ${baris.kontak1} ${baris.noHp1} ${baris.kontak2} ${baris.noHp2} ${baris.alamatKirim} ${baris.catatanAlamat}`.toLocaleLowerCase("id-ID");
      return teks.includes(cari) || (kunciCari && nsKunci(baris.ns).includes(kunciCari));
    });
  }

  function labelStatusKirim(status) {
    if (status === "terkirim") return "Terkirim";
    if (status === "siap") return "Siap Dikirim";
    return "Menunggu SJ Finance";
  }

  function kirimTampil() {
    return kirimDasar().filter((baris) => {
      if (ui.kirimStatus === "Semua") return true;
      return labelStatusKirim(baris.statusKirim) === ui.kirimStatus;
    });
  }

  function eksporKirimCsv() {
    const baris = kirimTampil();
    const kepala = ["No Surat Jalan", "No NS", "Produk", "Sales", "Customer", "Penerima", "Alamat Kirim", "Jumlah Pack", "Total Pcs", "Anggaran Packing", "Anggaran Kirim", "Realisasi Ongkir", "Sisa Ongkir", "Status", "Waktu Kirim WIB"];
    const isi = [kepala, ...baris.map((item) => [
      item.noSuratJalan || "Belum ada SJ",
      item.ns,
      item.produk,
      item.namaRequestSales || item.sales,
      item.customer,
      item.penerima,
      item.alamatKirim,
      item.totalPack,
      item.totalPcs,
      item.anggaranPacking,
      item.anggaranKirim,
      item.realisasiOngkir,
      sisaOngkir(item),
      labelStatusKirim(item.statusKirim),
      item.statusKirim === "terkirim" ? `${teksTanggalPendek(tanggalWib(item.terkirimIso))} ${jamWib(item.terkirimIso)}` : "",
    ])];
    const csv = `\uFEFF${isi.map((kolom) => kolom.map((sel) => `"${String(sel ?? "").replace(/"/g, '""')}"`).join(",")).join("\n")}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement("a");
    tautan.href = url;
    tautan.download = `pengiriman-${ui.kirimSemua ? "semua" : tanggalKirimDipilih()}.csv`;
    document.body.appendChild(tautan);
    tautan.click();
    tautan.remove();
    URL.revokeObjectURL(url);
  }

  function jamDetikWib(nilai) {
    const dasar = nilai ? new Date(nilai) : null;
    if (!dasar || Number.isNaN(dasar.getTime())) return "";
    const wib = new Date(dasar.getTime() + 7 * 60 * 60 * 1000);
    return `${String(wib.getUTCHours()).padStart(2, "0")}:${String(wib.getUTCMinutes()).padStart(2, "0")}:${String(wib.getUTCSeconds()).padStart(2, "0")}`;
  }

  function teksTanggalKirim(ymd) {
    const [tahun, bulan, tanggal] = String(ymd || "").split("-").map(Number);
    if (!tahun || !bulan || !tanggal) return "-";
    return `${tanggal} ${BULAN_PENDEK[bulan - 1]} ${tahun}`;
  }

  function htmlWaktuKirim(iso) {
    const ymd = tanggalWib(iso);
    const [tahun, bulan, tanggal] = String(ymd || "").split("-").map(Number);
    const hari = tahun && bulan && tanggal ? HARI_PANJANG[new Date(Date.UTC(tahun, bulan - 1, tanggal)).getUTCDay()] : "-";
    return `
      <div class="kirim-waktu">
        <div>${esc(hari)}</div>
        <div>${esc(teksTanggalKirim(ymd))}</div>
        <div class="kirim-jam">${esc(jamDetikWib(iso) || "-")}</div>
      </div>
    `;
  }

  function ikonOrang() {
    return `<svg class="kirim-ikon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="5" r="2.4" fill="currentColor"/><path d="M3.2 13.2c.6-2.4 2.4-3.6 4.8-3.6s4.2 1.2 4.8 3.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  }

  function ikonTelepon() {
    return `<svg class="kirim-ikon" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 2.8h2.1l.8 2.2-1.3 1.1a8.2 8.2 0 0 0 3.9 3.9l1.1-1.3 2.2.8v2.1c0 .6-.5 1.1-1.1 1.1C6.4 13.7 2.3 9.6 2.3 3.9c0-.6.5-1.1 1.1-1.1z" fill="currentColor"/></svg>`;
  }

  function ikonLokasi() {
    return `<svg class="kirim-ikon lokasi" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.6c-2.4 0-4.3 1.9-4.3 4.3 0 3.2 4.3 8.5 4.3 8.5s4.3-5.3 4.3-8.5c0-2.4-1.9-4.3-4.3-4.3zm0 5.8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" fill="currentColor"/></svg>`;
  }

  function htmlKontakKirim(label, nama, hp) {
    return `
      <div class="kirim-kontak">
        <span class="kirim-kontak-label">${esc(label)} :</span>
        ${ikonOrang()}
        <span>${esc(nama || "-")}</span>
        ${ikonTelepon()}
        <span class="kirim-hp">${esc(hp || "-")}</span>
      </div>
    `;
  }

  function htmlKartuProdukKirim(item, nomor) {
    const salesCustomer = `${item.namaRequestSales || item.sales || "-"} - ${item.customer || "-"}`;
    const catatan = [item.insheetTeks, ...(item.itemPacking || []).map((baris) => baris.keterangan).filter(Boolean)].filter(Boolean).join(" · ");
    const barisPack = (item.itemPacking || []).map((baris) => `
      <div class="kartu-pack-baris">
        <span>Per Packing : @${esc(formatAngka(baris.isiPerPack))} Pcs</span>
        <strong>Total ${esc(formatAngka(baris.totalPcs))} Pcs</strong>
      </div>
    `).join("");
    return `
      <article class="kartu-kirim-produk">
        <div class="kartu-kirim-atas">
          <strong class="kirim-ns">${nomor}. ${esc(item.ns)}</strong>
          <strong>${esc(formatAngka(item.totalPack))} Pack</strong>
        </div>
        <div class="kartu-kirim-meta">${esc(salesCustomer)}</div>
        <div class="kartu-kirim-meta">Nomor PO : ${esc(item.nomorPo || "-")}</div>
        <div class="kartu-kirim-produk-nama">${esc(item.produk || "Produk belum tercatat")}</div>
        ${barisPack || `<div class="kartu-pack-baris"><span>Per Packing : -</span><strong>Total ${esc(formatAngka(item.totalPcs))} Pcs</strong></div>`}
        <div class="kartu-kirim-catatan">Catatan: ${esc(catatan || "-")}</div>
        <div class="kartu-anggaran">
          <div class="kartu-anggaran-baris abu">
            <span>Ang. packing ${esc(teksRupiah(item.anggaranPacking))}</span>
            <span>Ang. kirim ${esc(teksRupiah(item.anggaranKirim))}</span>
          </div>
          <div class="kartu-anggaran-baris teal${sisaOngkir(item) < 0 ? " lebih" : ""}">
            <strong>Realisasi Ongkir: ${esc(teksRupiah(item.realisasiOngkir))}</strong>
            <strong>Sisa Ongkir: ${esc(teksRupiah(sisaOngkir(item)))}</strong>
          </div>
        </div>
        <button type="button" class="btn diam kecil" data-aksi="ubah-anggaran" data-ns="${esc(item.ns)}">Ubah Anggaran</button>
      </article>
    `;
  }

  function htmlSuratJalanKirim(item) {
    if (item.statusKirim === "terkirim") {
      return `
        <div class="kirim-sj">
          <div class="sj-badge"><span>PDF</span></div>
          <strong class="sj-judul">Surat Jalan</strong>
          <div>${esc(item.noSuratJalan)}</div>
          <div class="catatan-kecil">${esc(teksTanggalKirim(tanggalWib(item.sjIso)))} ${esc(jamDetikWib(item.sjIso))}</div>
          <span class="pill ok">Terkirim</span>
          <div class="catatan-kecil">${esc(teksTanggalKirim(tanggalWib(item.terkirimIso)))} ${esc(jamDetikWib(item.terkirimIso))} WIB</div>
        </div>
      `;
    }
    if (item.statusKirim === "siap") {
      return `
        <div class="kirim-sj">
          <div class="sj-badge"><span>PDF</span></div>
          <strong class="sj-judul">Surat Jalan</strong>
          <div>${esc(item.noSuratJalan)}</div>
          <div class="catatan-kecil">${esc(teksTanggalKirim(tanggalWib(item.sjIso)))} ${esc(jamDetikWib(item.sjIso))}</div>
          <button type="button" class="btn utama kecil" data-aksi="konfirmasi-kirim" data-ns="${esc(item.ns)}">Tandai Terkirim</button>
        </div>
      `;
    }
    return `
      <div class="kirim-sj">
        <span class="pill tunggu">Menunggu SJ Finance</span>
        <div class="catatan-kecil">Belum ada SJ</div>
        <button type="button" class="btn diam kecil" data-aksi="atur-pengiriman" data-ns="${esc(item.ns)}">Input SJ Finance</button>
        <button type="button" class="btn utama kecil" disabled>Tandai Terkirim</button>
        <div class="catatan-kecil">Butuh SJ Finance</div>
      </div>
    `;
  }

  function htmlPengiriman() {
    const hariAktif = tanggalKirimDipilih();
    const hariIniYmd = hariIni();
    const kemarin = geserTanggal(hariIniYmd, -1);
    const dasar = kirimDasar();
    const baris = kirimTampil();
    const menunggu = dasar.filter((item) => item.statusKirim === "menunggu").length;
    const siap = dasar.filter((item) => item.statusKirim === "siap").length;
    const terkirim = dasar.filter((item) => item.statusKirim === "terkirim").length;
    const judulHari = ui.kirimSemua ? "Semua hari" : teksTanggal(hariAktif, false);
    return `
      <section class="bagian rekap-atas">
        <div class="ready-filter kirim-filter">
          <input type="search" data-field="kirimCari" value="${esc(ui.kirimCari)}" placeholder="Cari NS, kontak, PIC, atau perusahaan" aria-label="Cari NS, kontak, PIC, atau perusahaan">
          <label class="kirim-tanggal">
            <span>Pilih Tanggal</span>
            <input type="date" data-field="kirimTanggal" value="${esc(hariAktif)}" aria-label="Pilih Tanggal">
          </label>
          <div class="seg kotak">
            <button class="${!ui.kirimSemua && hariAktif === hariIniYmd ? "aktif" : ""}" data-aksi="kirim-hari-ini">Hari ini</button>
            <button class="${!ui.kirimSemua && hariAktif === kemarin ? "aktif" : ""}" data-aksi="kirim-kemarin">Kemarin</button>
            <button class="${ui.kirimSemua ? "aktif" : ""}" data-aksi="kirim-semua">Semua</button>
          </div>
          <div class="seg kotak">
            <button class="${ui.kirimStatus === "Semua" ? "aktif" : ""}" data-aksi="kirim-status" data-nilai="Semua">Semua</button>
            <button class="${ui.kirimStatus === "Menunggu SJ Finance" ? "aktif" : ""}" data-aksi="kirim-status" data-nilai="Menunggu SJ Finance">Menunggu SJ Finance</button>
            <button class="${ui.kirimStatus === "Siap Dikirim" ? "aktif" : ""}" data-aksi="kirim-status" data-nilai="Siap Dikirim">Siap Dikirim</button>
            <button class="${ui.kirimStatus === "Terkirim" ? "aktif" : ""}" data-aksi="kirim-status" data-nilai="Terkirim">Terkirim</button>
          </div>
          <button type="button" class="btn utama kecil" data-aksi="kirim-ekspor">Export CSV</button>
        </div>
        <p class="kirim-ringkas">Menunggu SJ Finance <strong>${menunggu}</strong> · Siap Dikirim <strong>${siap}</strong> · Terkirim <strong>${terkirim}</strong></p>
      </section>
      <section class="bagian rekap-ringkas-bagian">
        <h2>Pengiriman</h2>
        <p class="caption">Daftar ini berisi No NS yang sudah Ready Kirim dan sudah di-request Sales, termasuk yang masih menunggu Surat Jalan dari Finance. Tombol Tandai Terkirim baru bisa diklik setelah No Surat Jalan Finance terisi.</p>
        <div class="grid-3 rekap-angka">
          <div class="metric"><div class="nilai">${menunggu}</div><div class="nama">Menunggu SJ Finance</div></div>
          <div class="metric"><div class="nilai">${siap}</div><div class="nama">Siap Dikirim</div></div>
          <div class="metric"><div class="nilai">${terkirim}</div><div class="nama">Terkirim</div></div>
        </div>
        ${baris.length === 0 ? `<p class="kosong">Belum ada pengiriman pada ${esc(judulHari)}.</p>` : `
          <div class="table-wrap">
            <table class="ready-kirim pengiriman-tabel">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Penerima & Alamat Kirim</th>
                  <th class="tengah">Surat Jalan</th>
                  <th>Pengiriman Produk</th>
                </tr>
              </thead>
              <tbody>
                ${baris.map((item, indeks) => `
                  <tr>
                    <td data-label="Waktu">${htmlWaktuKirim(item.requestIso)}</td>
                    <td data-label="Penerima & Alamat Kirim">
                      ${htmlKontakKirim("Kontak 1", item.kontak1, item.noHp1)}
                      ${htmlKontakKirim("Kontak 2", item.kontak2, item.noHp2)}
                      <div class="kirim-alamat-label">Alamat Pengiriman</div>
                      <div class="kirim-alamat">${ikonLokasi()}<span>${esc(item.alamatKirim || "-")}</span></div>
                      <div class="kirim-catatan-label">Catatan Alamat Pengiriman</div>
                      <div>${esc(item.catatanAlamat || "-")}</div>
                    </td>
                    <td data-label="Surat Jalan" class="tengah">${htmlSuratJalanKirim(item)}</td>
                    <td data-label="Pengiriman Produk">${htmlKartuProdukKirim(item, indeks + 1)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `}
      </section>
    `;
  }

  function tanggalSjDipilih() {
    return ui.sjTanggal || hariIni();
  }

  function simpanPilihanSj() {
    sessionStorage.setItem("qc-packing-sj-semua", ui.sjSemua ? "1" : "0");
    sessionStorage.setItem("qc-packing-sj-tanggal", tanggalSjDipilih());
    sessionStorage.setItem("qc-packing-sj-status", ui.sjStatus);
  }

  function pilihHariSj(ymd) {
    ui.sjSemua = false;
    ui.sjTanggal = ymd || hariIni();
    simpanPilihanSj();
    gambar();
  }

  function labelStatusSj(status) {
    if (status === "terkirim") return "Sudah Terkirim";
    if (status === "terbit") return "SJ Terbit";
    return "Perlu Terbit SJ";
  }

  function sjDasar() {
    const hari = tanggalSjDipilih();
    const cari = ui.sjCari.trim().toLocaleLowerCase("id-ID");
    const kunciCari = nsKunci(cari);
    return daftarListPengiriman().filter((baris) => {
      if (!ui.sjSemua && baris.tanggal !== hari) return false;
      if (!cari) return true;
      const teks = `${baris.ns} ${baris.namaRequestSales} ${baris.sales} ${baris.customer} ${baris.noSuratJalan} ${baris.produk}`.toLocaleLowerCase("id-ID");
      return teks.includes(cari) || (kunciCari && nsKunci(baris.ns).includes(kunciCari));
    });
  }

  function sjTampil() {
    return sjDasar().filter((baris) => {
      if (ui.sjStatus === "Semua") return true;
      if (ui.sjStatus === "Perlu Terbit SJ") return baris.statusSj === "perlu";
      if (ui.sjStatus === "SJ Terbit") return baris.statusSj === "terbit" || baris.statusSj === "terkirim";
      return true;
    });
  }

  function drafSj(ns) {
    const kunci = nsKunci(ns);
    if (Object.prototype.hasOwnProperty.call(ui.sjDraft, kunci)) return ui.sjDraft[kunci];
    const catatan = cariPengiriman(ns);
    return (catatan && catatan.noSuratJalan) || "";
  }

  function terbitkanSj(ns) {
    const siap = daftarReadyKirim().some((item) => nsKunci(item.ns) === nsKunci(ns));
    const catatan = cariPengiriman(ns);
    if (!siap || !requestSalesAktif(catatan)) {
      ui.sjPesan = "No NS ini belum di-request Sales atau belum Ready Kirim.";
      gambar();
      return;
    }
    const nomor = String(drafSj(ns) || "").trim();
    if (!nomor) {
      ui.sjPesan = "Isi nomor Surat Jalan sebelum diterbitkan.";
      gambar();
      return;
    }
    const sekarang = stempel();
    const nomorSama = catatan.noSuratJalan === nomor;
    const tetapTerkirim = catatan.statusKirim === "terkirim";
    data.pengiriman = daftarPengiriman().map((item) => (
      item.id === catatan.id || nsKunci(item.noNs) === nsKunci(ns)
        ? {
          ...item,
          noSuratJalan: nomor,
          statusKirim: tetapTerkirim ? "terkirim" : "siap",
          statusSj: tetapTerkirim ? "terkirim" : "terbit",
          siapIso: item.siapIso || sekarang,
          sjIso: nomorSama && item.sjIso ? item.sjIso : sekarang,
          updatedAt: sekarang,
          sumber: "finance",
        }
        : item
    ));
    delete ui.sjDraft[nsKunci(ns)];
    ui.sjEditNs = "";
    ui.sjPesan = "";
    simpan();
    gambar();
  }

  function eksporSjCsv() {
    const baris = sjTampil();
    const kepala = ["Waktu Request", "No NS", "Produk", "Sales", "Customer", "Jumlah Pack", "Total Pcs", "Insheet", "Penerima", "Alamat", "No Surat Jalan", "Status", "Waktu Terbit WIB"];
    const isi = [kepala, ...baris.map((item) => [
      `${teksTanggalKirim(tanggalWib(item.requestIso))} ${jamDetikWib(item.requestIso)}`,
      item.ns,
      item.produk,
      item.namaRequestSales || item.sales,
      item.customer,
      item.totalPack,
      item.totalPcs,
      item.insheetTeks || "",
      item.kontak1 || item.penerima,
      item.alamatKirim,
      item.noSuratJalan || "",
      labelStatusSj(item.statusSj),
      item.sjIso ? `${teksTanggalKirim(tanggalWib(item.sjIso))} ${jamDetikWib(item.sjIso)}` : "",
    ])];
    const csv = `\uFEFF${isi.map((kolom) => kolom.map((sel) => `"${String(sel ?? "").replace(/"/g, '""')}"`).join(",")).join("\n")}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement("a");
    tautan.href = url;
    tautan.download = `surat-jalan-finance-${ui.sjSemua ? "semua" : tanggalSjDipilih()}.csv`;
    document.body.appendChild(tautan);
    tautan.click();
    tautan.remove();
    URL.revokeObjectURL(url);
  }

  function htmlAksiSuratJalan(item) {
    const sedangEdit = nsKunci(ui.sjEditNs) === nsKunci(item.ns);
    if (item.statusSj === "perlu" || sedangEdit) {
      return `
        <div class="sj-form">
          <input type="text" data-field="sjDraft-${esc(nsKunci(item.ns))}" value="${esc(drafSj(item.ns))}" placeholder="Nomor Surat Jalan" aria-label="Nomor Surat Jalan ${esc(item.ns)}">
          <button type="button" class="btn utama kecil" data-aksi="terbitkan-sj" data-ns="${esc(item.ns)}">${sedangEdit ? "Simpan SJ" : "Terbitkan SJ"}</button>
          ${sedangEdit ? `<button type="button" class="btn diam kecil" data-aksi="batal-edit-sj">Batal</button>` : ""}
        </div>
      `;
    }
    return `
      <div class="kirim-sj">
        <div class="sj-badge"><span>PDF</span></div>
        <strong class="sj-judul">Surat Jalan</strong>
        <div>${esc(item.noSuratJalan)}</div>
        <div class="catatan-kecil">${esc(teksTanggalKirim(tanggalWib(item.sjIso)))} ${esc(jamDetikWib(item.sjIso))} WIB</div>
        ${item.statusSj === "terkirim" ? `<span class="pill ok">Sudah Terkirim</span>` : `<span class="pill jalan">SJ Terbit</span>`}
        <button type="button" class="btn diam kecil" data-aksi="edit-sj" data-ns="${esc(item.ns)}">Edit</button>
      </div>
    `;
  }

  function htmlSuratJalanFinance() {
    const hariAktif = tanggalSjDipilih();
    const hariIniYmd = hariIni();
    const kemarin = geserTanggal(hariIniYmd, -1);
    const dasar = sjDasar();
    const baris = sjTampil();
    const perlu = dasar.filter((item) => item.statusSj === "perlu").length;
    const terbit = dasar.filter((item) => item.statusSj === "terbit").length;
    const terkirim = dasar.filter((item) => item.statusSj === "terkirim").length;
    const judulHari = ui.sjSemua ? "Semua hari" : teksTanggal(hariAktif, false);
    return `
      <section class="bagian rekap-atas">
        <div class="ready-filter kirim-filter">
          <input type="search" data-field="sjCari" value="${esc(ui.sjCari)}" placeholder="Cari No NS, Sales, Customer, atau No SJ" aria-label="Cari Surat Jalan Finance">
          <label class="kirim-tanggal">
            <span>Pilih Tanggal</span>
            <input type="date" data-field="sjTanggal" value="${esc(hariAktif)}" aria-label="Pilih Tanggal Surat Jalan">
          </label>
          <div class="seg kotak">
            <button class="${!ui.sjSemua && hariAktif === hariIniYmd ? "aktif" : ""}" data-aksi="sj-hari-ini">Hari ini</button>
            <button class="${!ui.sjSemua && hariAktif === kemarin ? "aktif" : ""}" data-aksi="sj-kemarin">Kemarin</button>
            <button class="${ui.sjSemua ? "aktif" : ""}" data-aksi="sj-semua">Semua</button>
          </div>
          <div class="seg kotak">
            <button class="${ui.sjStatus === "Semua" ? "aktif" : ""}" data-aksi="sj-status" data-nilai="Semua">Semua</button>
            <button class="${ui.sjStatus === "Perlu Terbit SJ" ? "aktif" : ""}" data-aksi="sj-status" data-nilai="Perlu Terbit SJ">Perlu Terbit SJ</button>
            <button class="${ui.sjStatus === "SJ Terbit" ? "aktif" : ""}" data-aksi="sj-status" data-nilai="SJ Terbit">SJ Terbit</button>
          </div>
          <button type="button" class="btn utama kecil" data-aksi="sj-ekspor">Export CSV</button>
        </div>
        <p class="kirim-ringkas">Perlu Terbit SJ <strong>${perlu}</strong> · SJ Terbit <strong>${terbit}</strong> · Sudah Terkirim <strong>${terkirim}</strong></p>
      </section>
      <section class="bagian rekap-ringkas-bagian">
        <h2>Surat Jalan (Finance)</h2>
        <p class="caption">Daftar ini berisi No NS yang sudah Ready Kirim dan sudah di-request Sales. Finance menerbitkan Surat Jalan di sini. Setelah SJ terbit, tab Pengiriman langsung menampilkan nomor SJ dan tombol Tandai Terkirim aktif.</p>
        ${ui.sjPesan ? `<div class="callout warn"><strong>Belum bisa diterbitkan</strong>${esc(ui.sjPesan)}</div>` : ""}
        <div class="grid-3 rekap-angka">
          <div class="metric"><div class="nilai">${perlu}</div><div class="nama">Perlu Terbit SJ</div></div>
          <div class="metric"><div class="nilai">${terbit}</div><div class="nama">SJ Terbit</div></div>
          <div class="metric"><div class="nilai">${terkirim}</div><div class="nama">Sudah Terkirim</div></div>
        </div>
        ${baris.length === 0 ? `<p class="kosong">Belum ada antrean Surat Jalan pada ${esc(judulHari)}.</p>` : `
          <div class="table-wrap">
            <table class="ready-kirim sj-finance-tabel">
              <thead>
                <tr>
                  <th>Waktu Request</th>
                  <th>No NS & Produk</th>
                  <th>Sales & Customer</th>
                  <th>Detail Packing</th>
                  <th>Penerima & Alamat</th>
                  <th>Surat Jalan</th>
                </tr>
              </thead>
              <tbody>
                ${baris.map((item) => `
                  <tr>
                    <td data-label="Waktu Request">${htmlWaktuKirim(item.requestIso)}</td>
                    <td data-label="No NS & Produk">
                      <div class="ready-produk">
                        ${htmlFotoForecast({ noNs: item.ns, produk: item.produk, imageUrl: item.imageUrl })}
                        <div>
                          <strong class="kirim-ns">${esc(item.ns)}</strong>
                          <div>${esc(item.produk || "Produk belum tercatat")}</div>
                          ${item.statusSj === "perlu" ? `<span class="pill tunggu">Perlu Terbit SJ</span>` : ""}
                        </div>
                      </div>
                    </td>
                    <td data-label="Sales & Customer">
                      <div>${esc(item.namaRequestSales || item.sales || "-")}</div>
                      <div class="catatan-kecil">${esc(item.customer || "-")}</div>
                    </td>
                    <td data-label="Detail Packing">
                      <div><b>${esc(formatAngka(item.totalPack))} Pack</b> · ${esc(formatAngka(item.totalPcs))} Pcs</div>
                      <div class="catatan-kecil">${esc(item.insheetTeks || "Insheet: tidak ada")}</div>
                      <div class="catatan-kecil">Ang. packing ${esc(teksRupiah(item.anggaranPacking))} · Ang. kirim ${esc(teksRupiah(item.anggaranKirim))}</div>
                      <div class="catatan-kecil${sisaOngkir(item) < 0 ? " anggaran-lebih" : ""}">Sisa Ongkir ${esc(teksRupiah(sisaOngkir(item)))}</div>
                    </td>
                    <td data-label="Penerima & Alamat">
                      <div>${esc(item.kontak1 || item.penerima || "-")}${item.noHp1 ? ` · <span class="kirim-hp">${esc(item.noHp1)}</span>` : ""}</div>
                      <div class="catatan-kecil">${esc(item.alamatKirim || "-")}</div>
                    </td>
                    <td data-label="Surat Jalan">${htmlAksiSuratJalan(item)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `}
      </section>
    `;
  }

  function htmlModalPengiriman() {
    if (!ui.aturNs) return "";
    return `
      <div class="modal-latar">
        <div class="modal modal-kirim">
          <h2>Atur Pengiriman</h2>
          <p class="caption">${esc(ui.aturNs)} langsung masuk ke tab Pengiriman setelah Request Sales aktif. No Surat Jalan Finance boleh diisi belakangan. Tombol Tandai Terkirim baru aktif setelah SJ terisi.</p>
          ${ui.aturPesan ? `<div class="callout warn"><strong>Belum bisa disimpan</strong>${esc(ui.aturPesan)}</div>` : ""}
          <label class="saklar"><input type="checkbox" data-field="aturRequest" ${ui.aturRequest ? "checked" : ""}><span class="rel"></span><span>Request Sales</span></label>
          <label class="field">Nama Sales</label>
          <input type="text" data-field="aturNamaSales" value="${esc(ui.aturNamaSales)}" placeholder="Nama Sales yang request">
          <label class="field">No Surat Jalan (Finance)</label>
          <input type="text" data-field="aturSj" value="${esc(ui.aturSj)}" placeholder="Contoh: SJ-2026-001">
          <label class="field">Kontak 1</label>
          <input type="text" data-field="aturPenerima" value="${esc(ui.aturPenerima)}" placeholder="Nama kontak, opsional">
          <label class="field">No HP Kontak 1</label>
          <input type="text" data-field="aturHp1" value="${esc(ui.aturHp1)}" placeholder="Opsional">
          <label class="field">Kontak 2</label>
          <input type="text" data-field="aturKontak2" value="${esc(ui.aturKontak2)}" placeholder="Opsional">
          <label class="field">No HP Kontak 2</label>
          <input type="text" data-field="aturHp2" value="${esc(ui.aturHp2)}" placeholder="Opsional">
          <label class="field">Alamat Pengiriman</label>
          <input type="text" data-field="aturAlamat" value="${esc(ui.aturAlamat)}" placeholder="Opsional">
          <label class="field">Catatan Alamat Pengiriman</label>
          <input type="text" data-field="aturCatatanAlamat" value="${esc(ui.aturCatatanAlamat)}" placeholder="Opsional">
          <label class="field">Anggaran Packing (Rp)</label>
          <input type="text" inputmode="numeric" data-field="aturAnggaranPacking" value="${esc(ui.aturAnggaranPacking)}" placeholder="Opsional, contoh 47000">
          <label class="field">Anggaran Kirim (Rp)</label>
          <input type="text" inputmode="numeric" data-field="aturAnggaranKirim" value="${esc(ui.aturAnggaranKirim)}" placeholder="Opsional, contoh 150000">
          <label class="field">Realisasi Ongkir (Rp)</label>
          <input type="text" inputmode="numeric" data-field="aturRealisasiOngkir" value="${esc(ui.aturRealisasiOngkir)}" placeholder="Opsional">
          <p class="caption" data-sisa-ongkir>Sisa Ongkir: ${esc(teksRupiah(angkaAnggaran(ui.aturAnggaranKirim) - angkaAnggaran(ui.aturRealisasiOngkir)))}</p>
          <div class="grid-2" style="margin-top:14px">
            <button type="button" class="btn utama lebar" data-aksi="simpan-pengiriman">Simpan</button>
            <button type="button" class="btn diam lebar" data-aksi="batal-pengiriman">Batal</button>
          </div>
        </div>
      </div>
    `;
  }

  function htmlModalAnggaran() {
    if (!ui.anggaranNs) return "";
    return `
      <div class="modal-latar">
        <div class="modal modal-kirim">
          <h2>Ubah Anggaran</h2>
          <p class="caption">${esc(ui.anggaranNs)}. Sisa Ongkir dihitung dari Anggaran Kirim dikurangi Realisasi Ongkir.</p>
          ${ui.aturPesan ? `<div class="callout warn"><strong>Belum bisa disimpan</strong>${esc(ui.aturPesan)}</div>` : ""}
          <label class="field">Anggaran Packing (Rp)</label>
          <input type="text" inputmode="numeric" data-field="aturAnggaranPacking" value="${esc(ui.aturAnggaranPacking)}" placeholder="Opsional, contoh 47000">
          <label class="field">Anggaran Kirim (Rp)</label>
          <input type="text" inputmode="numeric" data-field="aturAnggaranKirim" value="${esc(ui.aturAnggaranKirim)}" placeholder="Opsional, contoh 150000">
          <label class="field">Realisasi Ongkir (Rp)</label>
          <input type="text" inputmode="numeric" data-field="aturRealisasiOngkir" value="${esc(ui.aturRealisasiOngkir)}" placeholder="Opsional">
          <p class="caption" data-sisa-ongkir>Sisa Ongkir: ${esc(teksRupiah(angkaAnggaran(ui.aturAnggaranKirim) - angkaAnggaran(ui.aturRealisasiOngkir)))}</p>
          <div class="grid-2" style="margin-top:14px">
            <button type="button" class="btn utama lebar" data-aksi="simpan-anggaran">Simpan</button>
            <button type="button" class="btn diam lebar" data-aksi="batal-anggaran">Batal</button>
          </div>
        </div>
      </div>
    `;
  }

  function htmlModalKonfirmasiKirim() {
    if (!ui.konfirmasiKirimNs) return "";
    const catatan = cariPengiriman(ui.konfirmasiKirimNs);
    return `
      <div class="modal-latar">
        <div class="modal modal-kirim">
          <h2>Konfirmasi Pengiriman</h2>
          <p class="caption">${esc(ui.konfirmasiKirimNs)} · SJ ${esc((catatan && catatan.noSuratJalan) || "-")}. Isi realisasi ongkir jika sudah diketahui, lalu tandai terkirim.</p>
          ${ui.aturPesan ? `<div class="callout warn"><strong>Belum bisa disimpan</strong>${esc(ui.aturPesan)}</div>` : ""}
          <label class="field">Anggaran Packing (Rp)</label>
          <input type="text" inputmode="numeric" data-field="aturAnggaranPacking" value="${esc(ui.aturAnggaranPacking)}" placeholder="Opsional">
          <label class="field">Anggaran Kirim (Rp)</label>
          <input type="text" inputmode="numeric" data-field="aturAnggaranKirim" value="${esc(ui.aturAnggaranKirim)}" placeholder="Opsional">
          <label class="field">Realisasi Ongkir (Rp)</label>
          <input type="text" inputmode="numeric" data-field="aturRealisasiOngkir" value="${esc(ui.aturRealisasiOngkir)}" placeholder="Opsional">
          <p class="caption" data-sisa-ongkir>Sisa Ongkir: ${esc(teksRupiah(angkaAnggaran(ui.aturAnggaranKirim) - angkaAnggaran(ui.aturRealisasiOngkir)))}</p>
          <div class="grid-2" style="margin-top:14px">
            <button type="button" class="btn utama lebar" data-aksi="tandai-terkirim" data-ns="${esc(ui.konfirmasiKirimNs)}">Tandai Terkirim</button>
            <button type="button" class="btn diam lebar" data-aksi="batal-konfirmasi-kirim">Batal</button>
          </div>
        </div>
      </div>
    `;
  }

  function htmlRekap() {
    const kontrol = htmlKontrolRekap();
    const judulHari = ui.rekapSemua ? "Semua hari" : teksTanggal(tanggalDipilih(), false);
    const orangRekap = rekapOrang().filter((r) => ui.filterTim === "Semua" || r.tim === ui.filterTim);
    const daftarSesi = sesiTampil();
    const selesai = daftarSesi.filter((s) => s.status === "selesai");
    const totalBagus = selesai.filter((s) => s.tim === "QC").reduce((jumlah, s) => jumlah + angka(s.qtyBagus), 0);
    const totalReject = selesai.filter((s) => s.tim === "QC").reduce((jumlah, s) => jumlah + angka(s.qtyReject), 0);
    const totalPackQty = selesai.filter((s) => s.tim === "Packing").reduce((jumlah, s) => jumlah + qtySesi(s), 0);
    const jumlahJalan = daftarSesi.filter((s) => s.status === "berjalan").length;
    const jumlahHold = daftarSesi.filter((s) => s.status === "hold").length;
    const nsRows = rekapNs();
    const absenHariIni = data.orang.filter((o) => o.absen && (ui.filterTim === "Semua" || o.tim === ui.filterTim));
    const bagian = ui.rekapBagian === "ns" ? "ns" : "orang";

    const tabelOrang = `
      <div class="table-wrap">
        <table class="rekap-ringkas">
          <thead>
            <tr>
              <th>Nama</th><th class="angka">Sesi</th><th>Hasil</th><th class="angka">Waktu</th><th>Catatan</th>
            </tr>
          </thead>
          <tbody>
            ${orangRekap.length === 0 ? `<tr><td colspan="5">Belum ada petugas.</td></tr>` : orangRekap.map((r) => {
              const hasil = r.tim === "Packing"
                ? `Total ${formatAngka(r.pack)} Pack (${formatAngka(r.qty)} Pcs)`
                : `${formatAngka(r.qty)} pcs`;
              const catatan = [];
              if (r.berjalan > 0) catatan.push(`${r.berjalan} belum selesai`);
              else if (r.selesai > 0) catatan.push("Selesai");
              if (r.hold > 0) catatan.push(`Hold ${formatAngka(r.hold)} mnt`);
              if (r.tim === "QC" && r.reject > 0) catatan.push(`Reject ${formatAngka(r.reject)}`);
              if (r.tim === "Packing" && r.insheet > 0) catatan.push(`Insheet ${formatAngka(r.insheet)}`);
              return `
                <tr>
                  <td><strong>${esc(r.nama)}</strong><div class="catatan-kecil">${esc(r.tim)}</div></td>
                  <td class="angka">${r.jumlahSesi}</td>
                  <td>${esc(hasil)}</td>
                  <td class="angka">${formatAngka(r.menit)} mnt</td>
                  <td>${esc(catatan.join(" · ") || "-")}</td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;

    const tabelNs = `
      <div class="table-wrap">
        <table class="rekap-ringkas">
          <thead>
            <tr>
              <th>No NS</th><th>Qty PO / Masuk</th><th>Hasil QC</th><th>Hasil Packing</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${nsRows.length === 0 ? `<tr><td colspan="5">Belum ada No NS.</td></tr>` : nsRows.flatMap((r) => {
              const terbuka = ui.nsDibuka === r.ns;
              const utama = `
                <tr>
                  <td><button class="ns-btn" data-aksi="buka-ns" data-ns="${esc(r.ns)}">${terbuka ? "▾" : "▸"} ${esc(r.ns)}</button></td>
                  <td>${esc(teksQtyPoMasuk(r.sesi))}</td>
                  <td>${esc(hasilQcNs(r))}</td>
                  <td>${hasilPackingNs(r)}</td>
                  <td><div class="badge-baris">${badgeStatusDaftar(r.sesi)}</div></td>
                </tr>
              `;
              if (!terbuka) return [utama];
              return [utama, `<tr class="detail"><td colspan="5">${htmlDetailNs(r.sesi)}</td></tr>`];
            }).join("")}
          </tbody>
        </table>
      </div>
    `;

    return `
      ${kontrol}
      <section class="bagian rekap-ringkas-bagian">
        <div class="grid-4 rekap-angka">
          <div class="metric"><div class="nilai">${selesai.length}</div><div class="nama">Sesi Selesai</div></div>
          <div class="metric"><div class="nilai">${jumlahJalan} / ${jumlahHold}</div><div class="nama">Jalan / Hold</div></div>
          <div class="metric"><div class="nilai">${formatAngka(totalBagus + totalReject)}</div><div class="nama">Hasil QC</div></div>
          <div class="metric"><div class="nilai">${formatAngka(totalPackQty)}</div><div class="nama">Hasil Packing</div></div>
        </div>
        ${absenHariIni.length ? `<p class="absen-ringkas">Absen: ${esc(absenHariIni.map((o) => `${o.nama} (${o.tim})`).join(", "))}</p>` : ""}
        ${!ui.rekapSemua && daftarSesi.length === 0 ? `<p class="kosong">${statusSinkron === "sambung" ? "Data rekap dari server belum bisa dimuat karena penyimpanan bersama sedang gangguan. Data yang tersimpan di perangkat ini tetap ditampilkan jika ada." : `Belum ada data pada ${esc(judulHari)}.`}</p>` : ""}
        <div class="seg kotak subtab-rekap">
          <button class="${bagian === "orang" ? "aktif" : ""}" data-aksi="rekap-bagian" data-nilai="orang">Rekap per Orang</button>
          <button class="${bagian === "ns" ? "aktif" : ""}" data-aksi="rekap-bagian" data-nilai="ns">Rekap per No NS</button>
        </div>
        ${bagian === "ns" ? tabelNs : tabelOrang}
      </section>
    `;
  }

  function teksSimpan() {
    if (modeSimpan === "bersama") {
      return "Data uji coba tersimpan bersama. Isian di tablet kantor bisa dilihat dari perangkat lain, dan tetap ada setelah halaman dimuat ulang.";
    }
    return "Data uji coba tersimpan di browser perangkat ini. Isian tetap ada setelah halaman dimuat ulang, tetapi tidak muncul otomatis di perangkat lain.";
  }

  function gambar() {
    const akar = document.getElementById("app");
    akar.classList.toggle("lebar-kirim", ui.tab === "kirim" || ui.tab === "sj");
    const jejak = tangkapFokus();
    if (!ui.siap) {
      akar.innerHTML = `<p class="muted">Memuat data uji coba...</p>`;
      return;
    }
    const qcBerjalan = data.sesi.filter((s) => s.tim === "QC" && s.status !== "selesai").length;
    const pkBerjalan = data.sesi.filter((s) => s.tim === "Packing" && s.status !== "selesai").length;
    akar.innerHTML = `
      <div class="judul-baris">
        <div>
          <p class="eyebrow">Gudang</p>
          <h1>Input QC dan Packing</h1>
          <p class="tanggal-hari">${esc(teksTanggal(hariIni(), false))}</p>
        </div>
        <div class="sinkron-bar">
          <span id="status-sinkron" class="status-sinkron${statusSinkron === "sambung" ? " sambung" : ""}">${esc(teksStatusSinkron())}</span>
          ${modeMandiri() ? "" : `<button type="button" class="btn-segar" data-aksi="segarkan">Segarkan</button>`}
        </div>
      </div>
      <p class="lead">Setiap pagi admin mencatat siapa yang absen. Sesi QC dan Packing dihitung dari klik Mulai sampai klik Selesai. Tombol Hold mewajibkan alasan, dan waktu selama hold tidak dihitung. Saat selesai, QC mengisi qty bagus dan qty reject, sedangkan Packing mengisi Jumlah Pack dan Jumlah Per Pack. Kalau sesi QC atau Packing lewat dari target waktu, alasan wajib diisi. Nama petugas awal masih contoh, dan Admin IN bisa menambah nama di master data.</p>
      <div class="callout info">
        <strong>Uji coba</strong>
        ${esc(teksSimpan())} Dashboard tetap menyimpan input yang sudah selesai, termasuk alasan hold.
      </div>
      ${statusSinkron === "sambung" ? `
        <div class="callout warn" id="banner-gangguan">
          <strong>Penyimpanan bersama sedang gangguan</strong>
          Data sesi dari server belum bisa dimuat, jadi Dashboard bisa terlihat kosong. Ini bukan berarti data dihapus. Data yang sudah tersimpan di perangkat ini tetap dipakai. Tekan Segarkan lagi setelah penyimpanan pulih.
        </div>
      ` : ""}
      <div class="tabs">
        <button class="${ui.tab === "absen" ? "aktif" : ""}" data-aksi="tab" data-nilai="absen">1. Absen Pagi oleh Admin</button>
        <button class="${ui.tab === "qc" ? "aktif" : ""}" data-aksi="tab" data-nilai="qc">2. Input QC${qcBerjalan ? ` (${qcBerjalan})` : ""}</button>
        <button class="${ui.tab === "packing" ? "aktif" : ""}" data-aksi="tab" data-nilai="packing">3. Input Packing${pkBerjalan ? ` (${pkBerjalan})` : ""}</button>
        <button class="${ui.tab === "ready" ? "aktif" : ""}" data-aksi="tab" data-nilai="ready">4. Ready Kirim</button>
        <button class="${ui.tab === "sj" ? "aktif" : ""}" data-aksi="tab" data-nilai="sj">5. Surat Jalan (Finance)</button>
        <button class="${ui.tab === "kirim" ? "aktif" : ""}" data-aksi="tab" data-nilai="kirim">6. Pengiriman</button>
        <button class="${ui.tab === "rekap" ? "aktif" : ""}" data-aksi="tab" data-nilai="rekap">7. Dashboard Rekap</button>
      </div>
      ${ui.tab === "absen" ? htmlAbsen() : ""}
      ${ui.tab === "qc" ? htmlSesi("QC") : ""}
      ${ui.tab === "packing" ? htmlSesi("Packing") : ""}
      ${ui.tab === "ready" ? htmlReadyKirim() : ""}
      ${ui.tab === "sj" ? htmlSuratJalanFinance() : ""}
      ${ui.tab === "kirim" ? htmlPengiriman() : ""}
      ${ui.tab === "rekap" ? htmlRekap() : ""}
      ${htmlModalPengiriman()}
      ${htmlModalAnggaran()}
      ${htmlModalKonfirmasiKirim()}
      <div class="kaki">
        <span>${modeMandiri() ? "Penyimpanan di perangkat ini." : teksStatusSinkron()}</span>
        <button data-aksi="minta-hapus">Hapus data uji coba</button>
      </div>
      ${ui.gambarBesar ? `
        <div class="modal-latar lightbox-latar" data-aksi="tutup-gambar">
          <div class="lightbox">
            <img src="${esc(ui.gambarBesar)}" alt="Foto produk diperbesar">
            <button type="button" class="btn diam" data-aksi="tutup-gambar">Tutup</button>
          </div>
        </div>
      ` : ""}
      ${ui.konfirmasiHapus ? `
        <div class="modal-latar">
          <div class="modal">
            <h2>Hapus data uji coba?</h2>
            <p>Semua absensi, input, dan nama yang ditambahkan akan dihapus, lalu halaman kembali seperti awal.</p>
            <div class="grid-2">
              <button class="btn utama lebar" data-aksi="hapus">Ya, hapus dan mulai lagi</button>
              <button class="btn diam lebar" data-aksi="batal-hapus">Batal</button>
            </div>
          </div>
        </div>
      ` : ""}
      ${ui.masterHapusId ? (() => {
        const orang = data.orang.find((o) => o.id === ui.masterHapusId);
        if (!orang) return "";
        return `
        <div class="modal-latar">
          <div class="modal">
            <h2>Hapus nama dari master data?</h2>
            <p>Hapus ${esc(orang.nama)} dari master data posisi ${esc(orang.tim)}? Nama ini akan hilang dari daftar absensi dan dari pilihan nama saat input. Riwayat sesi yang sudah selesai tetap ada di Dashboard Rekap.</p>
            <div class="grid-2">
              <button class="btn utama lebar" data-aksi="hapus-master">Ya, hapus</button>
              <button class="btn diam lebar" data-aksi="batal-hapus-master">Batal</button>
            </div>
          </div>
        </div>`;
      })() : ""}
    `;
    pulihkanFokus(jejak);
  }

  function onKlik(ev) {
    const tombol = ev.target.closest("[data-aksi]");
    if (!tombol) return;
    const aksi = tombol.getAttribute("data-aksi");
    if (tombol.tagName === "INPUT" && tombol.type === "checkbox") return;
    if (aksi === "lihat-gambar") {
      ev.preventDefault();
      ui.gambarBesar = tombol.getAttribute("data-url") || "";
      gambar();
    } else if (aksi === "tutup-gambar") {
      if (ev.target.closest(".lightbox") && !ev.target.closest("[data-aksi='tutup-gambar']")) return;
      ui.gambarBesar = "";
      gambar();
    } else if (aksi === "segarkan") {
      tarikBersama(true);
      muatForecast();
    } else if (aksi === "tab") {
      ui.tab = tombol.getAttribute("data-nilai");
      sessionStorage.setItem("qc-packing-tab", ui.tab);
      gambar();
    } else if (aksi === "simpan-master") {
      simpanMaster();
    } else if (aksi === "minta-hapus-master") {
      mintaHapusMaster(tombol.getAttribute("data-id"));
    } else if (aksi === "batal-hapus-master") {
      batalHapusMaster();
    } else if (aksi === "hapus-master") {
      hapusMaster();
    } else if (aksi === "simpan-absen") {
      simpanAbsensi();
    } else if (aksi === "mode") {
      const tim = tombol.getAttribute("data-tim");
      const nilai = tombol.getAttribute("data-nilai");
      if (tim === "QC") ui.qcMode = nilai;
      else ui.pkMode = nilai;
      gambar();
    } else if (aksi === "pilih-forecast") {
      pilihForecast(tombol.getAttribute("data-tim"), tombol.getAttribute("data-ns"));
    } else if (aksi === "batal-forecast") {
      batalForecast(tombol.getAttribute("data-tim"));
    } else if (aksi === "forecast-hari-ini") {
      ui.forecastSemua = false;
      ui.forecastTanggal = hariIni();
      gambar();
    } else if (aksi === "forecast-kemarin") {
      ui.forecastSemua = false;
      ui.forecastTanggal = geserTanggal(hariIni(), -1);
      gambar();
    } else if (aksi === "forecast-semua") {
      ui.forecastSemua = true;
      gambar();
    } else if (aksi === "mulai") {
      mulaiSesi(tombol.getAttribute("data-tim"));
    } else if (aksi === "hold") {
      bukaHold(tombol.getAttribute("data-id"));
    } else if (aksi === "simpan-hold") {
      simpanHold();
    } else if (aksi === "batal-hold") {
      batalHold();
    } else if (aksi === "lanjut") {
      lanjutkanHold(tombol.getAttribute("data-id"));
    } else if (aksi === "selesai") {
      bukaSelesai(tombol.getAttribute("data-tim"), tombol.getAttribute("data-id"));
    } else if (aksi === "simpan-selesai") {
      simpanSelesai(tombol.getAttribute("data-tim"));
    } else if (aksi === "batal-selesai") {
      batalSelesai(tombol.getAttribute("data-tim"));
    } else if (aksi === "tambah-packing") {
      if (!Array.isArray(ui.pkBaris) || ui.pkBaris.length === 0) resetBarisPacking();
      ui.pkBaris.push(barisPackingKosong());
      gambar();
    } else if (aksi === "hapus-packing") {
      const indeks = Number(tombol.getAttribute("data-index"));
      if (indeks > 0 && Array.isArray(ui.pkBaris) && ui.pkBaris[indeks]) {
        ui.pkBaris.splice(indeks, 1);
        gambar();
      }
    } else if (aksi === "filter") {
      ui.filterTim = tombol.getAttribute("data-nilai");
      gambar();
    } else if (aksi === "rekap-bagian") {
      ui.rekapBagian = tombol.getAttribute("data-nilai") === "ns" ? "ns" : "orang";
      sessionStorage.setItem("qc-packing-rekap-bagian", ui.rekapBagian);
      gambar();
    } else if (aksi === "ready-hari-ini") {
      pilihHariReady(hariIni());
    } else if (aksi === "ready-kemarin") {
      pilihHariReady(geserTanggal(hariIni(), -1));
    } else if (aksi === "ready-semua") {
      ui.readySemua = true;
      simpanPilihanReady();
      gambar();
    } else if (aksi === "ready-ekspor") {
      eksporReadyCsv();
    } else if (aksi === "atur-pengiriman") {
      bukaAturPengiriman(tombol.getAttribute("data-ns"));
    } else if (aksi === "simpan-pengiriman") {
      simpanAturPengiriman();
    } else if (aksi === "batal-pengiriman") {
      tutupAturPengiriman();
    } else if (aksi === "ubah-anggaran") {
      bukaAnggaran(tombol.getAttribute("data-ns"));
    } else if (aksi === "simpan-anggaran") {
      if (simpanAnggaran(ui.anggaranNs)) {
        ui.anggaranNs = "";
        ui.aturPesan = "";
        simpan();
        gambar();
      }
    } else if (aksi === "batal-anggaran") {
      tutupAnggaran();
    } else if (aksi === "konfirmasi-kirim") {
      bukaKonfirmasiKirim(tombol.getAttribute("data-ns"));
    } else if (aksi === "tandai-terkirim") {
      tandaiTerkirim(tombol.getAttribute("data-ns") || ui.konfirmasiKirimNs);
    } else if (aksi === "batal-konfirmasi-kirim") {
      batalKonfirmasiKirim();
    } else if (aksi === "kirim-hari-ini") {
      pilihHariKirim(hariIni());
    } else if (aksi === "kirim-kemarin") {
      pilihHariKirim(geserTanggal(hariIni(), -1));
    } else if (aksi === "kirim-semua") {
      ui.kirimSemua = true;
      simpanPilihanKirim();
      gambar();
    } else if (aksi === "kirim-status") {
      ui.kirimStatus = tombol.getAttribute("data-nilai") || "Semua";
      simpanPilihanKirim();
      gambar();
    } else if (aksi === "kirim-ekspor") {
      eksporKirimCsv();
    } else if (aksi === "sj-hari-ini") {
      pilihHariSj(hariIni());
    } else if (aksi === "sj-kemarin") {
      pilihHariSj(geserTanggal(hariIni(), -1));
    } else if (aksi === "sj-semua") {
      ui.sjSemua = true;
      simpanPilihanSj();
      gambar();
    } else if (aksi === "sj-status") {
      ui.sjStatus = tombol.getAttribute("data-nilai") || "Semua";
      simpanPilihanSj();
      gambar();
    } else if (aksi === "sj-ekspor") {
      eksporSjCsv();
    } else if (aksi === "terbitkan-sj") {
      terbitkanSj(tombol.getAttribute("data-ns"));
    } else if (aksi === "edit-sj") {
      ui.sjEditNs = tombol.getAttribute("data-ns") || "";
      ui.sjPesan = "";
      gambar();
    } else if (aksi === "batal-edit-sj") {
      ui.sjEditNs = "";
      ui.sjPesan = "";
      gambar();
    } else if (aksi === "rekap-hari-ini") {
      pilihHariRekap(hariIni());
    } else if (aksi === "rekap-kemarin") {
      pilihHariRekap(geserTanggal(hariIni(), -1));
    } else if (aksi === "rekap-semua") {
      ui.rekapSemua = true;
      ui.nsDibuka = "";
      simpanPilihanHari();
      gambar();
    } else if (aksi === "rekap-mundur") {
      pilihHariRekap(geserTanggal(tanggalDipilih(), -1));
    } else if (aksi === "rekap-maju") {
      pilihHariRekap(geserTanggal(tanggalDipilih(), 1));
    } else if (aksi === "rekap-pilih") {
      pilihHariRekap(tombol.getAttribute("data-nilai"));
    } else if (aksi === "buka-ns") {
      const ns = tombol.getAttribute("data-ns");
      ui.nsDibuka = ui.nsDibuka === ns ? "" : ns;
      gambar();
    } else if (aksi === "minta-hapus") {
      ui.konfirmasiHapus = true;
      gambar();
    } else if (aksi === "batal-hapus") {
      ui.konfirmasiHapus = false;
      gambar();
    } else if (aksi === "hapus") {
      hapusData();
    }
  }

  function onUbah(ev) {
    const el = ev.target;
    if (el.matches("[data-aksi='absen']")) {
      ubahAbsen(el.getAttribute("data-id"), el.checked);
      return;
    }
    if (el.matches("[data-aksi='qc-tim']")) {
      const nama = el.getAttribute("data-id");
      ui.qcTim = el.checked ? Array.from(new Set([...ui.qcTim, nama])) : ui.qcTim.filter((n) => n !== nama);
      gambar();
      return;
    }
    if (el.matches("[data-aksi='pk-tim']")) {
      const nama = el.getAttribute("data-id");
      ui.pkTim = el.checked ? Array.from(new Set([...ui.pkTim, nama])) : ui.pkTim.filter((n) => n !== nama);
      gambar();
      return;
    }
    if (catatBarisPacking(el)) return;
    const field = el.getAttribute("data-field");
    if (field === "rekapTanggal") {
      if (el.value) pilihHariRekap(el.value);
      return;
    }
    if (field === "readyTanggal") {
      if (el.value) pilihHariReady(el.value);
      return;
    }
    if (field === "kirimTanggal") {
      if (el.value) pilihHariKirim(el.value);
      return;
    }
    if (field === "sjTanggal") {
      if (el.value) pilihHariSj(el.value);
      return;
    }
    if (field && field.startsWith("sjDraft-")) {
      ui.sjDraft[field.slice(8)] = el.value;
      return;
    }
    if (field === "aturRequest") {
      ui.aturRequest = el.checked;
      return;
    }
    if (field === "forecastTanggal") {
      if (el.value) {
        ui.forecastSemua = false;
        ui.forecastTanggal = el.value;
        gambar();
      }
      return;
    }
    if (field === "qcNs" || field === "pkNs") {
      ui[field] = rapikanNoNs(el.value);
      gambar();
      return;
    }
    if (field) ui[field] = el.value;
  }

  function onKetik(ev) {
    const barisPacking = catatBarisPacking(ev.target);
    const field = ev.target.getAttribute("data-field");
    if (!barisPacking && field && field.startsWith("sjDraft-")) {
      ui.sjDraft[field.slice(8)] = ev.target.value;
      return;
    }
    if (!barisPacking && field) ui[field] = ev.target.value;
    if (field === "forecastCari" || field === "readyCari" || field === "kirimCari" || field === "sjCari") {
      gambar();
      return;
    }
    if (field === "aturAnggaranPacking" || field === "aturAnggaranKirim" || field === "aturRealisasiOngkir") {
      const sisa = document.querySelector("[data-sisa-ongkir]");
      if (sisa) sisa.textContent = `Sisa Ongkir: ${teksRupiah(angkaAnggaran(ui.aturAnggaranKirim) - angkaAnggaran(ui.aturRealisasiOngkir))}`;
    }
    if (barisPacking || field === "pkInsheetPack" || field === "pkInsheetIsi") {
      const ringkas = document.getElementById("ringkas-packing");
      if (ringkas) ringkas.innerHTML = teksRingkasPacking();
    }
  }

  document.addEventListener("click", onKlik);
  document.addEventListener("change", onUbah);
  document.addEventListener("input", onKetik);

  gambar();
  muatAwal();
  if (!modeMandiri()) {
    setInterval(() => {
      tarikBersama();
      muatForecast();
    }, 10000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        tarikBersama();
        muatForecast();
      }
    });
    window.addEventListener("focus", () => {
      tarikBersama();
      muatForecast();
    });
    window.addEventListener("online", () => {
      tarikBersama();
      muatForecast();
    });
  }
})();
