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
    rekapSemua: sessionStorage.getItem("qc-packing-rekap-semua") === "1",
    rekapTanggal: sessionStorage.getItem("qc-packing-rekap-tanggal") || "",
    qcMode: "sendiri",
    pkMode: "sendiri",
    qcTim: ["Petugas QC 1 (Contoh)", "Petugas QC 2 (Contoh)"],
    pkTim: ["Petugas Packing 1 (Contoh)", "Petugas Packing 2 (Contoh)"],
    qcNama: "Petugas QC 1 (Contoh)",
    pkNama: "Petugas Packing 1 (Contoh)",
    qcNs: "",
    pkNs: "",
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
    pkPack: "",
    pkIsi: "",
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
    };
  }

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

  function teksRingkasPacking() {
    const pack = angka(ui.pkPack);
    const isi = angka(ui.pkIsi);
    const insheetPack = angka(ui.pkInsheetPack);
    const insheetIsi = angka(ui.pkInsheetIsi);
    return `Packing utama: ${formatAngka(pack)} pack × ${formatAngka(isi)} = ${formatAngka(pack * isi)}. Insheet: ${formatAngka(insheetPack)} pack × ${formatAngka(insheetIsi)} = ${formatAngka(insheetPack * insheetIsi)}.`;
  }

  function teksQtyNs(sesi, ambil) {
    if (!sesi || sesi.length === 0) return "-";
    return sesi.map((s) => `${s.tim} ${formatAngka(ambil(s))}`).join(", ");
  }

  function teksInsheetNs(sesi) {
    const packing = (sesi || []).filter((s) => s.tim === "Packing");
    if (packing.length === 0) return "-";
    const selesai = packing.filter((s) => s.status === "selesai");
    if (selesai.length === 0) return "Belum selesai";
    return selesai.map((s) => teksInsheet(s)).join("; ");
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

  function isiTampil(nilai, campur) {
    if (campur) return "berbeda";
    if (nilai === null || nilai === undefined || nilai === "") return "-";
    return formatAngka(nilai);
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

  async function tarikBersama() {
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
      const res = await fetch("/api/state", { cache: "no-store" });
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
    const nsBersih = ns.trim();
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
      insheetPack: "",
      insheetIsiPerPack: "",
      insheetQty: "",
      status: "berjalan",
      holds: [],
      updatedAt: mulaiIso,
    };
    data.sesi = [baru, ...data.sesi];
    const pesan = `Mulai tercatat pukul ${baru.mulai} untuk ${nama}, NS ${nsBersih}. Waktu dihitung sejak klik Mulai, sebelum geser barang.`;
    if (tim === "QC") {
      ui.qcPesan = pesan;
      ui.qcNs = "";
      ui.qcQtyAwal = "";
      ui.qcQtyMasuk = "";
    } else {
      ui.pkPesan = pesan;
      ui.pkNs = "";
      ui.pkQtyAwal = "";
      ui.pkQtyMasuk = "";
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
      const nsJalan = Array.from(new Set(sesiJalan.map((s) => s.ns))).join(", ");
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
      ui.pkPack = "";
      ui.pkIsi = "";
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
    const pack = ui.pkPack;
    const isi = ui.pkIsi;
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
      if (pack.trim() === "" || isi.trim() === "") {
        setPesan("Isi Packingnya berapa dan Isi per pack-nya berapa dulu.");
        gambar();
        return;
      }
      if (Number.isNaN(Number(pack)) || Number.isNaN(Number(isi)) || Number(pack) < 0 || Number(isi) < 0) {
        setPesan("Packingnya dan isi per pack harus berupa angka.");
        gambar();
        return;
      }
      if (Number(pack) > 0 && Number(isi) <= 0) {
        setPesan("Isi per pack harus lebih dari 0.");
        gambar();
        return;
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
        const hasil = angka(pack) * angka(isi);
        return {
          ...ditutup,
          selesaiIso,
          selesai,
          durasiMenit: durasi,
          jumlahPack: String(angka(pack)),
          isiPerPack: String(angka(isi)),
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
    const hasilPack = angka(pack) * angka(isi);
    const hasilInsheet = insheetPackNilai * insheetIsiNilai;
    const catatanInsheet = insheetPackNilai > 0
      ? ` Insheet: ${formatAngka(insheetPackNilai)} pack × ${formatAngka(insheetIsiNilai)} = ${formatAngka(hasilInsheet)}.`
      : " Insheet: tidak ada.";
    const catatan = target
      ? tim === "Packing"
        ? `Selesai pukul ${selesai}: ${target.nama}, NS ${target.ns}, packingnya ${formatAngka(angka(pack))} pack, isi per pack ${formatAngka(angka(isi))}, qty hasil ${formatAngka(hasilPack)}.${catatanInsheet} Durasi kerja ${formatAngka(durasiKerja({ ...target, holds: target.holds.map((h) => (h.selesaiIso ? h : { ...h, selesaiIso, selesai })) }, selesaiIso))} menit, waktu hold ${formatAngka(lamaHold)} menit tidak dihitung. Input ini sudah hilang dari daftar Packing dan masuk ke Dashboard Rekap.`
        : `Selesai pukul ${selesai}: ${target.nama}, NS ${target.ns}, qty bagus ${formatAngka(angka(bagus))} pcs, qty reject ${formatAngka(angka(reject))} pcs. Durasi kerja ${formatAngka(durasiKerja({ ...target, holds: target.holds.map((h) => (h.selesaiIso ? h : { ...h, selesaiIso, selesai })) }, selesaiIso))} menit, waktu hold ${formatAngka(lamaHold)} menit tidak dihitung. Input ini sudah hilang dari daftar ${tim} dan masuk ke Dashboard Rekap.`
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
      ui.pkPack = "";
      ui.pkIsi = "";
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
          daftarNs: Array.from(new Set(milik.map((s) => s.ns))).join(", "),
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

  function daftarTanggalSesi() {
    const hitung = new Map();
    data.sesi.forEach((s) => {
      const hari = tanggalSesi(s);
      if (!hari) return;
      hitung.set(hari, (hitung.get(hari) || 0) + 1);
    });
    return Array.from(hitung.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }

  function teksHariSesi(daftar) {
    return Array.from(new Set((daftar || []).map((s) => tanggalSesi(s)).filter(Boolean)))
      .sort()
      .map((hari) => teksTanggal(hari, true))
      .join(", ");
  }

  function rekapNs() {
    const grup = new Map();
    sesiTampil().forEach((s) => {
      const ada = grup.get(s.ns) ?? {
        ns: s.ns,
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
      grup.set(s.ns, ada);
    });
    return Array.from(grup.values()).sort((a, b) => a.ns.localeCompare(b.ns));
  }

  function detailNsOrang() {
    const grup = new Map();
    sesiTampil().forEach((s) => {
      anggotaSesi(s).forEach((namaAnggota) => {
        const pembagi = anggotaSesi(s).length;
        const kunci = `${s.tim}|${s.ns}|${namaAnggota}`;
        const ada = grup.get(kunci) ?? {
          ns: s.ns,
          tim: s.tim,
          nama: namaAnggota,
          qty: 0,
          bagus: 0,
          reject: 0,
          pack: 0,
          isi: null,
          isiCampur: false,
          menit: 0,
          hold: 0,
          selesai: 0,
          berjalan: 0,
          bersama: false,
          sesi: [],
        };
        ada.sesi.push(s);
        if (pembagi > 1) ada.bersama = true;
        ada.hold += holdSelesai(s);
        if (s.status === "selesai") {
          ada.selesai += 1;
          ada.qty += qtySesi(s) / pembagi;
          ada.bagus += angka(s.qtyBagus) / pembagi;
          ada.reject += angka(s.qtyReject) / pembagi;
          ada.pack += angka(s.jumlahPack) / pembagi;
          if (s.tim === "Packing") {
            const isi = angka(s.isiPerPack);
            if (ada.isi === null) ada.isi = isi;
            else if (ada.isi !== isi) ada.isiCampur = true;
          }
          ada.menit += s.durasiMenit ?? 0;
        } else {
          ada.berjalan += 1;
        }
        grup.set(kunci, ada);
      });
    });
    return Array.from(grup.values()).sort(
      (a, b) => a.ns.localeCompare(b.ns) || a.tim.localeCompare(b.tim) || a.nama.localeCompare(b.nama)
    );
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
    const pack = ui.pkPack;
    const isi = ui.pkIsi;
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
          <p class="caption">${esc(sesiDitutup.nama)}, NS ${esc(sesiDitutup.ns)}, mulai pukul ${esc(sesiDitutup.mulai)}. Isi hasil sebelum sesi ditutup.</p>
          ${pesanSelesai ? `<div class="callout warn"><strong>Belum bisa disimpan</strong>${esc(pesanSelesai)}</div>` : ""}
          ${tim === "Packing" ? `
          <div class="grid-2">
            <div>
              <label class="field">Packingnya berapa</label>
              <input type="number" min="0" inputmode="decimal" data-field="pkPack" value="${esc(pack)}" placeholder="Jumlah pack">
            </div>
            <div>
              <label class="field">Isi per pack-nya berapa</label>
              <input type="number" min="0" inputmode="decimal" data-field="pkIsi" value="${esc(isi)}" placeholder="Isi tiap pack">
            </div>
          </div>
          <div class="blok-insheet">
            <h3>Insheet</h3>
            <p class="caption">Isi kalau ada insheet. Kalau tidak ada, biarkan kosong atau isi 0.</p>
            <div class="grid-2">
              <div>
                <label class="field">Berapa pack</label>
                <input type="number" min="0" inputmode="decimal" data-field="pkInsheetPack" value="${esc(insheetPack)}" placeholder="0 jika tidak ada">
              </div>
              <div>
                <label class="field">1 pack-nya berapa</label>
                <input type="number" min="0" inputmode="decimal" data-field="pkInsheetIsi" value="${esc(insheetIsi)}" placeholder="Isi tiap pack insheet">
              </div>
            </div>
          </div>
          <p class="ringkas-hasil" id="ringkas-packing">${esc(teksRingkasPacking())}</p>
          <p>Qty PO ${formatAngka(qtyPoSesi(sesiDitutup))}. Qty masuk gudang ${formatAngka(qtyMasukSesi(sesiDitutup))}. Qty hasil packing dihitung dari Packingnya × isi per pack, terpisah dari insheet. Target waktu ${formatAngka(targetWaktu(sesiDitutup))} menit, dihitung dari qty masuk gudang: qty 1.000 = 20 menit dan berlaku kelipatan${jumlahOrangSesi(sesiDitutup) > 1 ? `, dibagi ${jumlahOrangSesi(sesiDitutup)} orang` : ""}. Kanban ${esc(sesiDitutup.kanban)} hanya dicatat dan tidak mengubah target waktu Packing.</p>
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
      <section class="bagian">
        <h2>Input Sesi ${tim}</h2>
        <p class="caption">${tim === "Packing" ? "Pilih nama, isi No NS, Qty PO, dan Qty masuk gudang, lalu klik Mulai sebelum geser barang. Target waktu Packing dihitung dari Qty masuk gudang: qty 1.000 = 20 menit, dan berlaku kelipatan. Kalau dikerjakan bersama, target waktu juga dibagi jumlah orang. Warna kanban tetap dicatat, tetapi tidak mengubah target waktu Packing. Kalau dikerjakan berdua atau sebagai satu tim, pilih Bersama sebagai tim dan tandai semua petugas yang ikut. Hasil kerja bersama dibagi rata ke tiap orang. Saat Selesai, isi Packingnya berapa, Isi per pack-nya berapa, dan Insheet jika ada. Kalau durasi kerja lewat dari target, alasan lewat dari waktu wajib diisi. Kalau pekerjaan tertahan, klik Hold dan isi alasannya." : "Pilih nama, isi No NS, Qty PO, dan Qty masuk gudang, lalu klik Mulai sebelum geser barang. Target waktu QC mengikuti warna kanban dan berlaku kelipatan dari Qty masuk gudang. Contoh: Hijau dengan qty masuk gudang 500 lembar = 15 menit, Hijau dengan qty masuk gudang 2.000 lembar = 60 menit. Kalau dikerjakan bersama, target waktu juga dibagi jumlah orang. Kalau dikerjakan berdua atau sebagai satu tim, pilih Bersama sebagai tim dan tandai semua petugas yang ikut. Hasil kerja bersama dibagi rata ke tiap orang. Qty bagus dan qty reject diisi saat klik Selesai. Kalau durasi kerja lewat dari target, alasan lewat dari waktu wajib diisi. Kalau pekerjaan tertahan, klik Hold dan isi alasannya."}</p>
        ${pesan ? `<div class="callout info"><strong>Catatan</strong>${esc(pesan)}</div>` : ""}
        ${daftarHadir.length === 0 ? `<p>Semua petugas ${tim} tercatat absen hari ini.</p>` : `
          <div class="grid-2">
            <div class="kartu">
              <div class="seg kotak">
                <button class="${mode === "sendiri" ? "aktif" : ""}" data-aksi="mode" data-tim="${tim}" data-nilai="sendiri">Dikerjakan sendiri</button>
                <button class="${mode === "bersama" ? "aktif" : ""}" data-aksi="mode" data-tim="${tim}" data-nilai="bersama">Bersama sebagai tim</button>
              </div>
              ${mode === "sendiri" ? `
                <label class="field">Nama ${tim} yang hadir</label>
                <select data-field="${prefix}Nama">
                  ${daftarHadir.map((o) => `<option value="${esc(o.nama)}" ${o.nama === namaAktif ? "selected" : ""}>${esc(o.nama)}</option>`).join("")}
                </select>
              ` : `
                <p>Pilih petugas ${tim} yang bekerja bersama:</p>
                ${daftarHadir.map((o) => htmlSaklar(o.nama, o.nama, timDipilih.includes(o.nama), tim === "QC" ? "qc-tim" : "pk-tim")).join("")}
              `}
              <label class="field">No NS</label>
              <input type="text" data-field="${prefix}Ns" value="${esc(ns)}" placeholder="Contoh: NS-2612-081">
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
                <div><span>Selesai dihitung</span><span>${tim === "Packing" ? "Saat klik Selesai, setelah isi Packingnya berapa, Isi per pack-nya berapa, dan Insheet jika ada" : "Saat klik Selesai, setelah isi qty bagus dan qty reject"}</span></div>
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
          <p class="caption">${esc(sesiHold.nama)}, NS ${esc(sesiHold.ns)}, Qty PO ${esc(teksQtyPo(sesiHold))}, Qty masuk gudang ${esc(teksQtyMasuk(sesiHold))}, mulai pukul ${esc(sesiHold.mulai)}. Alasan hold wajib diisi.</p>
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
                    <td>${esc(s.ns)}</td>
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

  function htmlBar(items, satuan) {
    const maks = Math.max(1, ...items.map((i) => i.value));
    if (items.length === 0) return `<p class="kosong">Belum ada data.</p>`;
    return items.map((i) => `
      <div class="baris-bar">
        <div class="atas"><span>${esc(i.label)}</span><span>${esc(i.display)}</span></div>
        <div class="jalur"><div class="isi" style="width:${Math.max(4, (i.value / maks) * 100)}%"></div></div>
        <div class="meta-bar">${esc(i.meta)}</div>
      </div>
    `).join("");
  }

  function htmlKontrolRekap() {
    const hariAktif = tanggalDipilih();
    const hariIniYmd = hariIni();
    const kemarin = geserTanggal(hariIniYmd, -1);
    const judulHari = ui.rekapSemua ? "Semua hari" : teksTanggal(hariAktif, false);
    const chips = daftarTanggalSesi();
    return `
      <section class="bagian">
        <div class="kepala-bagian">
          <div>
            <h2>Dashboard Rekap</h2>
            <p class="judul-hari" id="judul-hari-rekap">${esc(judulHari)}</p>
            <p class="caption">Pilih hari untuk melihat input pada tanggal itu. Semua angka, notice, rekap per orang, dan rekap per No NS mengikuti hari yang dipilih.</p>
          </div>
          <div class="seg kotak">
            <button class="${ui.filterTim === "Semua" ? "aktif" : ""}" data-aksi="filter" data-nilai="Semua">Semua</button>
            <button class="${ui.filterTim === "QC" ? "aktif" : ""}" data-aksi="filter" data-nilai="QC">QC</button>
            <button class="${ui.filterTim === "Packing" ? "aktif" : ""}" data-aksi="filter" data-nilai="Packing">Packing</button>
          </div>
        </div>
        <div class="kontrol-hari">
          <div class="seg kotak">
            <button class="${!ui.rekapSemua && hariAktif === hariIniYmd ? "aktif" : ""}" data-aksi="rekap-hari-ini">Hari ini</button>
            <button class="${!ui.rekapSemua && hariAktif === kemarin ? "aktif" : ""}" data-aksi="rekap-kemarin">Kemarin</button>
            <button class="${ui.rekapSemua ? "aktif" : ""}" data-aksi="rekap-semua">Semua hari</button>
          </div>
          <div class="pilih-tanggal">
            <button type="button" class="btn diam kecil" data-aksi="rekap-mundur" aria-label="Hari sebelumnya">‹</button>
            <input type="date" data-field="rekapTanggal" value="${esc(hariAktif)}" aria-label="Pilih tanggal rekap">
            <button type="button" class="btn diam kecil" data-aksi="rekap-maju" aria-label="Hari berikutnya">›</button>
          </div>
        </div>
        ${chips.length ? `
          <div class="chip-hari">
            ${chips.map(([hari, jumlah]) => `
              <button type="button" class="chip-tanggal${!ui.rekapSemua && hariAktif === hari ? " aktif" : ""}" data-aksi="rekap-pilih" data-nilai="${esc(hari)}">${esc(teksTanggal(hari, true))} · ${jumlah}</button>
            `).join("")}
          </div>
        ` : ""}
      </section>
    `;
  }

  function htmlRekap() {
    const kontrol = htmlKontrolRekap();
    const judulHari = ui.rekapSemua ? "Semua hari" : teksTanggal(tanggalDipilih(), false);
    if (!ui.rekapSemua && sesiHariDipilih().length === 0) {
      return `${kontrol}<section class="bagian"><p class="kosong">Belum ada data QC atau Packing pada ${esc(judulHari)}.</p></section>`;
    }
    const orangRekap = rekapOrang().filter((r) => ui.filterTim === "Semua" || r.tim === ui.filterTim);
    const daftarSesi = sesiTampil();
    const selesai = daftarSesi.filter((s) => s.status === "selesai");
    const totalQty = selesai.reduce((jumlah, s) => jumlah + qtySesi(s), 0);
    const totalBagus = selesai.filter((s) => s.tim === "QC").reduce((jumlah, s) => jumlah + angka(s.qtyBagus), 0);
    const totalReject = selesai.filter((s) => s.tim === "QC").reduce((jumlah, s) => jumlah + angka(s.qtyReject), 0);
    const totalPack = selesai.filter((s) => s.tim === "Packing").reduce((jumlah, s) => jumlah + angka(s.jumlahPack), 0);
    const totalPackQty = selesai.filter((s) => s.tim === "Packing").reduce((jumlah, s) => jumlah + qtySesi(s), 0);
    const totalMenit = selesai.reduce((jumlah, s) => jumlah + (s.durasiMenit ?? 0), 0);
    const totalHold = daftarSesi.reduce((jumlah, s) => jumlah + holdSelesai(s), 0);
    const totalBerjalan = daftarSesi.filter((s) => s.status !== "selesai").length;
    const jumlahHadir = data.orang.filter((o) => !o.absen && (ui.filterTim === "Semua" || o.tim === ui.filterTim)).length;
    const jumlahAbsen = data.orang.filter((o) => o.absen && (ui.filterTim === "Semua" || o.tim === ui.filterTim)).length;
    const nsRows = rekapNs();
    const detail = detailNsOrang();
    const notice = daftarSesi.filter((s) => s.status === "selesai" && (qtyKurang(s) > 0 || lewatWaktu(s, s.durasiMenit)));
    const absenHariIni = data.orang.filter((o) => o.absen && (ui.filterTim === "Semua" || o.tim === ui.filterTim));

    return `
      ${kontrol}
      <section class="bagian">
        <div class="kepala-bagian">
          <div>
            <h2>Ringkasan ${esc(judulHari)}</h2>
            <p class="caption">Ringkasan input pada hari yang dipilih, termasuk yang sudah selesai dan alasan hold. Kehadiran di bawah adalah catatan absensi yang sedang berlaku.</p>
          </div>
        </div>
        <p>Durasi kerja dihitung dari klik Mulai sampai klik Selesai, lalu dikurangi waktu hold. Qty QC adalah qty bagus ditambah qty reject. Qty Packing adalah Packingnya × isi per pack.</p>
        <div class="grid-4">
          <div class="metric"><div class="nilai">${jumlahHadir} hadir</div><div class="nama">Kehadiran</div><div class="detail">${jumlahAbsen} absen</div></div>
          <div class="metric"><div class="nilai">${formatAngka(totalQty)} pcs</div><div class="nama">Total Qty Selesai</div><div class="detail">${selesai.length} input selesai</div></div>
          <div class="metric"><div class="nilai">${ui.filterTim === "Packing" ? `${formatAngka(totalPack)} pack` : `${formatAngka(totalBagus)} pcs`}</div><div class="nama">${ui.filterTim === "Packing" ? "Packingnya" : "Qty Bagus"}</div><div class="detail">${ui.filterTim === "Packing" ? `Qty hasil packing: ${formatAngka(totalPackQty)}` : ui.filterTim === "QC" ? `Qty reject: ${formatAngka(totalReject)} pcs` : `Qty reject: ${formatAngka(totalReject)} pcs. Packing: ${formatAngka(totalPack)} pack, qty ${formatAngka(totalPackQty)}`}</div></div>
          <div class="metric"><div class="nilai">${formatAngka(totalMenit)} menit</div><div class="nama">Total Durasi Kerja</div><div class="detail">Hold tidak dihitung: ${formatAngka(totalHold)} menit. ${totalBerjalan} sesi belum selesai</div></div>
        </div>
      </section>

      <div class="grid-2">
        <section class="bagian">
          <h2>Qty Selesai per Orang</h2>
          ${htmlBar(orangRekap.map((r) => ({
            label: `${r.nama} (${r.tim})`,
            value: r.qty,
            display: `${formatAngka(r.qty)} pcs`,
            meta: r.tim === "Packing" ? `Packingnya ${formatAngka(r.pack)} pack, isi per pack ${isiTampil(r.isi, r.isiCampur)}` : `Bagus ${formatAngka(r.bagus)} pcs, reject ${formatAngka(r.reject)} pcs`,
          })))}
        </section>
        <section class="bagian">
          <h2>Durasi Kerja per Orang</h2>
          ${htmlBar(orangRekap.map((r) => ({
            label: `${r.nama} (${r.tim})`,
            value: r.menit,
            display: `${formatAngka(r.menit)} menit`,
            meta: `Hold ${formatAngka(r.hold)} menit tidak dihitung`,
          })))}
        </section>
      </div>

      <section class="bagian">
        <h2>Rekap per Orang</h2>
        <p class="caption">Semua input tiap orang dijumlahkan. Hasil kerja bersama dibagi rata ke tiap anggota tim. Orang yang absen tidak dimasukkan. Durasi kerja sudah dikurangi waktu hold.</p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nama</th><th>Tim</th><th class="angka">Jumlah Input</th><th class="angka">Selesai</th><th class="angka">Belum Selesai</th>
                <th class="angka">Durasi Kerja</th><th class="angka">Waktu Hold</th><th class="angka">Qty Bagus</th><th class="angka">Qty Reject</th>
                <th class="angka">Packingnya</th><th class="angka">Isi per Pack</th>
                <th class="angka">Total Qty</th><th class="bungkus">Insheet</th><th>No NS</th>
              </tr>
            </thead>
            <tbody>
              ${orangRekap.length === 0 ? `<tr><td colspan="14">Belum ada petugas hadir.</td></tr>` : orangRekap.map((r) => `
                <tr>
                  <td>${esc(r.nama)}</td>
                  <td>${esc(r.tim)}</td>
                  <td class="angka">${r.jumlahSesi}</td>
                  <td class="angka">${r.selesai}</td>
                  <td class="angka">${r.berjalan}</td>
                  <td class="angka">${formatAngka(r.menit)} menit</td>
                  <td class="angka">${formatAngka(r.hold)} menit</td>
                  <td class="angka">${r.tim === "QC" ? `${formatAngka(r.bagus)} pcs` : "-"}</td>
                  <td class="angka">${r.tim === "QC" ? `${formatAngka(r.reject)} pcs` : "-"}</td>
                  <td class="angka">${r.tim === "Packing" ? `${formatAngka(r.pack)} pack` : "-"}</td>
                  <td class="angka">${r.tim === "Packing" ? isiTampil(r.selesai ? r.isi : null, r.isiCampur) : "-"}</td>
                  <td class="angka">${formatAngka(r.qty)} pcs</td>
                  <td class="bungkus">${r.tim === "Packing" ? esc(r.teksInsheetOrang || "-") : "-"}</td>
                  <td>${esc(r.daftarNs || "-")}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="bagian">
        <h2>Rekap per No NS</h2>
        <p class="caption">Setiap No NS tampil satu baris, termasuk kalau NS itu dikerjakan QC dan Packing. Qty PO dan Qty masuk gudang tampil per sesi. Insheet Packing ditampilkan terpisah dari hasil packing utama. Klik No NS untuk melihat hasil tiap orang. Kalau petugas Packing bekerja bersama, jumlah pack dan qty hasil dibagi rata, sedangkan isi per pack tetap sama untuk tiap orang.</p>
        <div class="table-wrap">
          <table class="ns-rekap">
            <thead>
              <tr>
                <th>No NS</th><th>Hari</th><th>Petugas</th>
                <th class="bungkus">Qty PO</th><th class="bungkus">Qty masuk gudang</th>
                <th class="angka">QC Qty Bagus</th><th class="angka">QC Qty Reject</th>
                <th class="angka">Packingnya</th><th class="angka">Isi per Pack</th><th class="angka">Packing Qty</th>
                <th class="bungkus">Insheet</th>
              </tr>
            </thead>
            <tbody>
              ${nsRows.length === 0 ? `<tr><td colspan="11">Belum ada No NS.</td></tr>` : nsRows.flatMap((r) => {
                const terbuka = ui.nsDibuka === r.ns;
                const utama = `
                  <tr>
                    <td><button class="ns-btn" data-aksi="buka-ns" data-ns="${esc(r.ns)}">${terbuka ? "▾" : "▸"} ${esc(r.ns)}</button></td>
                    <td>${esc(teksHariSesi(r.sesi) || "-")}</td>
                    <td>${esc(Array.from(r.petugas).join(", "))}</td>
                    <td class="bungkus">${esc(teksQtyNs(r.sesi, qtyPoSesi))}</td>
                    <td class="bungkus">${esc(teksQtyNs(r.sesi, qtyMasukSesi))}</td>
                    <td class="angka">${r.adaQc ? `${formatAngka(r.qcBagus)} pcs` : "-"}</td>
                    <td class="angka">${r.adaQc ? `${formatAngka(r.qcReject)} pcs` : "-"}</td>
                    <td class="angka">${r.adaPk ? `${formatAngka(r.pkPack)} pack` : "-"}</td>
                    <td class="angka">${r.adaPk ? isiTampil(r.pkIsi, r.pkIsiCampur) : "-"}</td>
                    <td class="angka">${r.adaPk ? `${formatAngka(r.pkQty)} pcs` : "-"}${r.adaPk ? `<div class="insheet-baris">${esc(teksInsheetNs(r.sesi))}</div>` : ""}</td>
                    <td class="bungkus">${esc(teksInsheetNs(r.sesi))}</td>
                  </tr>
                `;
                if (!terbuka) return [utama];
                const rinci = detail.filter((d) => d.ns === r.ns).map((d) => `
                  <tr class="detail">
                    <td>${d.bersama ? "Detail, dibagi rata" : "Detail"}</td>
                    <td>${esc(teksHariSesi(d.sesi) || "-")}</td>
                    <td>${esc(d.nama)} (${esc(d.tim)}${d.bersama ? ", kerja bersama" : ""})</td>
                    <td class="bungkus">${esc(d.sesi.map((s) => teksQtyPo(s)).join(", "))}</td>
                    <td class="bungkus">${esc(d.sesi.map((s) => teksQtyMasuk(s)).join(", "))}</td>
                    <td class="angka">${d.tim === "QC" ? (d.selesai > 0 ? `${formatAngka(d.bagus)} pcs` : "Belum selesai") : "-"}</td>
                    <td class="angka">${d.tim === "QC" ? (d.selesai > 0 ? `${formatAngka(d.reject)} pcs` : "Belum selesai") : "-"}</td>
                    <td class="angka">${d.tim === "Packing" ? (d.selesai > 0 ? `${formatAngka(d.pack)} pack` : "Belum selesai") : "-"}</td>
                    <td class="angka">${d.tim === "Packing" ? (d.selesai > 0 ? isiTampil(d.isi, d.isiCampur) : "Belum selesai") : "-"}</td>
                    <td class="angka">${d.tim === "Packing" ? (d.selesai > 0 ? `${formatAngka(d.qty)} pcs` : "Belum selesai") : "-"}${d.tim === "Packing" && d.selesai > 0 ? `<div class="insheet-baris">${esc(d.sesi.filter((s) => s.status === "selesai").map((s) => teksInsheet(s)).join("; "))}</div>` : ""}</td>
                    <td class="bungkus">${d.tim === "Packing" ? esc(d.sesi.filter((s) => s.status === "selesai").map((s) => teksInsheet(s)).join("; ") || "Belum selesai") : "-"}</td>
                  </tr>
                `);
                return [utama, ...rinci];
              }).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="bagian">
        <h2>Rincian Semua Input</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Hari</th><th>Tim</th><th>Nama</th><th>No NS</th><th>Kanban</th><th class="angka">Qty PO</th><th class="angka">Qty masuk gudang</th>
                <th>Mulai</th><th>Selesai</th><th class="angka">Durasi Kerja</th><th class="angka">Target Waktu</th>
                <th class="angka">Waktu Hold</th><th class="bungkus">Alasan Hold</th><th class="bungkus">Alasan Lewat Waktu</th><th class="angka">Qty Bagus</th><th class="angka">Qty Reject</th>
                <th class="angka">Packingnya</th><th class="angka">Isi per Pack</th><th class="angka">Qty Hasil</th><th class="bungkus">Insheet</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${daftarSesi.length === 0 ? `<tr><td colspan="22">Belum ada input.</td></tr>` : daftarSesi.map((s) => `
                <tr>
                  <td>${esc(teksTanggal(tanggalSesi(s), true) || "-")}</td>
                  <td>${esc(s.tim)}</td>
                  <td>${esc(kerjaBersama(s) ? `${s.nama} (kerja bersama)` : s.nama)}</td>
                  <td>${esc(s.ns)}</td>
                  <td>${esc(s.kanban)}</td>
                  <td class="angka">${esc(teksQtyPo(s))}</td>
                  <td class="angka">${esc(teksQtyMasuk(s))}</td>
                  <td>${esc(s.mulai)}</td>
                  <td>${esc(s.selesai || "-")}</td>
                  <td class="angka">${s.durasiMenit === null ? "-" : `${formatAngka(s.durasiMenit)} menit`}</td>
                  <td class="angka">${formatAngka(targetWaktu(s))} menit</td>
                  <td class="angka">${formatAngka(holdSelesai(s))} menit</td>
                  <td class="bungkus">${esc(alasanHold(s))}</td>
                  <td class="bungkus">${esc(s.status === "selesai" && s.alasanLewat ? s.alasanLewat : "-")}</td>
                  <td class="angka">${s.tim === "QC" && s.status === "selesai" ? `${formatAngka(angka(s.qtyBagus))} pcs` : "-"}</td>
                  <td class="angka">${s.tim === "QC" && s.status === "selesai" ? `${formatAngka(angka(s.qtyReject))} pcs` : "-"}</td>
                  <td class="angka">${s.tim === "Packing" && s.status === "selesai" ? `${formatAngka(angka(s.jumlahPack))} pack` : "-"}</td>
                  <td class="angka">${s.tim === "Packing" && s.status === "selesai" ? formatAngka(angka(s.isiPerPack)) : "-"}</td>
                  <td class="angka">${s.status === "selesai" ? `${formatAngka(qtySesi(s))} pcs` : "-"}</td>
                  <td class="bungkus">${esc(teksInsheet(s))}</td>
                  <td>${s.status === "selesai" ? `<span class="pill ok">Selesai</span>` : s.status === "hold" ? `<span class="pill hold">Hold</span>` : `<span class="pill jalan">Berjalan</span>`}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="bagian">
        <h2>Target Waktu per Warna Kanban</h2>
        <p class="caption">Tabel warna kanban ini berlaku untuk QC. Target QC dihitung per 1.000 lembar: Hijau 30 menit, Biru 45 menit, Merah 60 menit. Target itu berlaku kelipatan dari Qty masuk gudang. Contoh: kanban Hijau dengan qty masuk gudang 500 lembar = 15 menit, dan kanban Hijau dengan qty masuk gudang 2.000 lembar = 60 menit. Kalau dikerjakan bersama, target waktu dibagi jumlah orang. Contoh: Hijau dengan qty masuk gudang 1.000 lembar untuk 2 orang = 15 menit. Sesi lama yang belum punya Qty masuk gudang memakai Qty PO.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Kanban</th><th>Karakteristik</th><th>Target waktu QC / 1.000 lembar</th></tr></thead>
            <tbody>
              ${DATA_KANBAN.map((k) => `<tr><td>${k.warna}</td><td>${esc(k.karakteristik)}</td><td>${k.target} menit</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
        <p class="caption">Untuk Packing, target waktu berdasarkan Qty masuk gudang, bukan warna kanban. Qty 1.000 = 20 menit, dan berlaku kelipatan. Contoh: qty 500 = 10 menit, qty 1.000 = 20 menit, qty 2.000 = 40 menit, qty 3.000 = 60 menit. Kalau dikerjakan bersama, target waktu dibagi jumlah orang. Contoh: qty 1.000 untuk 2 orang = 10 menit. Sesi lama yang belum punya Qty masuk gudang memakai Qty PO.</p>
      </section>

      <section class="bagian">
        <h2>Notice Qty Kurang dan Lewat Waktu</h2>
        <p class="caption">Untuk QC, qty kurang muncul kalau qty bagus ditambah qty reject lebih kecil dari Qty masuk gudang. Untuk Packing, qty hasil adalah Packingnya × isi per pack, dan qty kurang muncul kalau hasil itu lebih kecil dari Qty masuk gudang. Insheet tidak dihitung sebagai hasil packing utama. Lewat waktu muncul kalau durasi kerja sesi QC atau Packing yang sudah selesai melebihi target waktunya. Target QC mengikuti warna kanban dan berlaku kelipatan dari Qty masuk gudang. Target Packing mengikuti Qty masuk gudang dan juga berlaku kelipatan. Kalau sesi dikerjakan bersama, target waktu dibagi jumlah orang. Kalau lewat dari target, alasan yang diisi tampil di kolom Alasan Lewat Waktu. Sesi lama yang belum punya Qty masuk gudang memakai Qty PO.</p>
        ${notice.length === 0 ? `<p class="kosong">Belum ada sesi selesai yang qty-nya kurang atau lewat dari target waktu.</p>` : `
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Hari</th><th>No NS</th><th>Tim</th><th>Petugas</th><th>Kanban</th><th>Qty PO</th><th>Qty masuk gudang</th><th>Qty Hasil</th>
                  <th>Notice Qty</th><th>Target Waktu</th><th>Durasi Kerja</th><th>Notice Waktu</th><th class="bungkus">Alasan Lewat Waktu</th>
                </tr>
              </thead>
              <tbody>
                ${notice.map((s) => `
                  <tr>
                    <td>${esc(teksTanggal(tanggalSesi(s), true) || "-")}</td>
                    <td>${esc(s.ns)}</td>
                    <td>${esc(s.tim)}</td>
                    <td>${esc(s.nama)}</td>
                    <td>${esc(s.kanban)}</td>
                    <td>${esc(teksQtyPo(s))}</td>
                    <td>${esc(teksQtyMasuk(s))}</td>
                    <td>${formatAngka(qtySesi(s))}${s.tim === "Packing" ? "" : " lembar"}</td>
                    <td>${qtyKurang(s) > 0 ? `<span class="pill warn">Qty kurang ${formatAngka(qtyKurang(s))}${s.tim === "Packing" ? "" : " lembar"}</span>` : "Qty sesuai"}</td>
                    <td>${formatAngka(targetWaktu(s))} menit</td>
                    <td>${formatAngka(s.durasiMenit ?? 0)} menit</td>
                    <td>${lewatWaktu(s, s.durasiMenit) ? `<span class="pill warn">Lewat ${formatAngka((s.durasiMenit ?? 0) - targetWaktu(s))} menit</span>` : "Sesuai target"}</td>
                    <td class="bungkus">${esc(s.alasanLewat || "-")}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `}
      </section>

      <section class="bagian">
        <h2>Yang Absen Hari Ini</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nama</th><th>Tim</th><th>Keterangan</th></tr></thead>
            <tbody>
              ${absenHariIni.length === 0 ? `<tr><td colspan="3">Tidak ada yang absen.</td></tr>` : absenHariIni.map((o) => `
                <tr><td>${esc(o.nama)}</td><td>${esc(o.tim)}</td><td><span class="pill warn">Absen</span></td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>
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
    const jejak = tangkapFokus();
    if (!ui.siap) {
      akar.innerHTML = `<p class="muted">Memuat data uji coba...</p>`;
      return;
    }
    const qcBerjalan = data.sesi.filter((s) => s.tim === "QC" && s.status !== "selesai").length;
    const pkBerjalan = data.sesi.filter((s) => s.tim === "Packing" && s.status !== "selesai").length;
    akar.innerHTML = `
      <div class="judul-baris">
        <h1>Input QC dan Packing</h1>
        <div class="sinkron-bar">
          <span id="status-sinkron" class="status-sinkron${statusSinkron === "sambung" ? " sambung" : ""}">${esc(teksStatusSinkron())}</span>
          ${modeMandiri() ? "" : `<button type="button" class="btn-segar" data-aksi="segarkan">Segarkan</button>`}
        </div>
      </div>
      <p class="lead">Setiap pagi admin mencatat siapa yang absen. Sesi QC dan Packing dihitung dari klik Mulai sampai klik Selesai. Tombol Hold mewajibkan alasan, dan waktu selama hold tidak dihitung. Saat selesai, QC mengisi qty bagus dan qty reject, sedangkan Packing mengisi Packingnya berapa dan Isi per pack-nya berapa. Kalau sesi QC atau Packing lewat dari target waktu, alasan wajib diisi. Nama petugas awal masih contoh, dan Admin IN bisa menambah nama di master data.</p>
      <div class="callout info">
        <strong>Uji coba</strong>
        ${esc(teksSimpan())} Dashboard tetap menyimpan input yang sudah selesai, termasuk alasan hold.
      </div>
      <div class="tabs">
        <button class="${ui.tab === "absen" ? "aktif" : ""}" data-aksi="tab" data-nilai="absen">1. Absen Pagi oleh Admin</button>
        <button class="${ui.tab === "qc" ? "aktif" : ""}" data-aksi="tab" data-nilai="qc">2. Input QC${qcBerjalan ? ` (${qcBerjalan})` : ""}</button>
        <button class="${ui.tab === "packing" ? "aktif" : ""}" data-aksi="tab" data-nilai="packing">3. Input Packing${pkBerjalan ? ` (${pkBerjalan})` : ""}</button>
        <button class="${ui.tab === "rekap" ? "aktif" : ""}" data-aksi="tab" data-nilai="rekap">4. Dashboard Rekap</button>
      </div>
      ${ui.tab === "absen" ? htmlAbsen() : ""}
      ${ui.tab === "qc" ? htmlSesi("QC") : ""}
      ${ui.tab === "packing" ? htmlSesi("Packing") : ""}
      ${ui.tab === "rekap" ? htmlRekap() : ""}
      <div class="kaki">
        <span>${modeMandiri() ? "Penyimpanan di perangkat ini." : teksStatusSinkron()}</span>
        <button data-aksi="minta-hapus">Hapus data uji coba</button>
      </div>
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
    if (aksi === "segarkan") {
      tarikBersama();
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
    } else if (aksi === "filter") {
      ui.filterTim = tombol.getAttribute("data-nilai");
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
    const field = el.getAttribute("data-field");
    if (field === "rekapTanggal") {
      if (el.value) pilihHariRekap(el.value);
      return;
    }
    if (field) ui[field] = el.value;
  }

  function onKetik(ev) {
    const field = ev.target.getAttribute("data-field");
    if (field) ui[field] = ev.target.value;
    if (field === "pkPack" || field === "pkIsi" || field === "pkInsheetPack" || field === "pkInsheetIsi") {
      const ringkas = document.getElementById("ringkas-packing");
      if (ringkas) ringkas.textContent = teksRingkasPacking();
    }
  }

  document.addEventListener("click", onKlik);
  document.addEventListener("change", onUbah);
  document.addEventListener("input", onKetik);

  gambar();
  muatAwal();
  if (!modeMandiri()) {
    setInterval(tarikBersama, 2500);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") tarikBersama();
    });
    window.addEventListener("focus", () => tarikBersama());
    window.addEventListener("online", () => tarikBersama());
  }
})();
