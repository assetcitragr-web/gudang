# Input QC dan Packing

Web uji coba untuk absen pagi, input QC, input Packing, dan dashboard rekap.

Alamat uji coba: https://input-qc-packing.vercel.app/

## Menjalankan lokal

Gunakan Node.js 24 dan PostgreSQL. Simpan konfigurasi lokal di `.env.local` yang diabaikan Git.

```dotenv
DATABASE_URL=postgresql://pt_qc_packing:PASSWORD@127.0.0.1:5432/pt_qc_packing
HOST=127.0.0.1
PORT=4173
```

```bash
npm ci
# Jika ada data lama, jalankan sekali sebelum start pertama
# npm run import:state -- .data/state.json
npm start
```

Buka `http://127.0.0.1:4173`.

Server Node menyimpan data dalam tabel PostgreSQL `qc_packing_state` (JSONB). Impor menerima state langsung atau JSON hasil GET `/api/state`. Jika tabel sudah berisi data, impor ditolak. Tanpa impor, server menyiapkan petugas contoh saat pertama berjalan. Endpoint Vercel lama masih memakai Blob dan tidak tersinkron dengan VPS.

Lihat [panduan deploy VPS](deploy/README.md) untuk rilis Docker dari branch `live` dan konfigurasi iframe Sistem Printhink.

Di versi yang di-host, perubahan dari perangkat lain muncul sendiri dalam beberapa detik. Status di atas halaman menunjukkan apakah data sedang tersambung, misalnya `Live · sinkron 10.12`. Tombol `Segarkan` mengambil data terbaru secara manual.

Dashboard Rekap dibuka pada hari ini menurut waktu WIB. Tombol `Hari ini`, `Kemarin`, dan `Semua`, serta pemilih tanggal, dipakai untuk melihat pekerjaan pada hari tertentu. Ringkasan di atas menampilkan sesi selesai, sesi jalan atau hold, hasil QC, dan hasil packing. Tabel dibuka lewat `Rekap per Orang` atau `Rekap per No NS`. Klik No NS untuk melihat rincian tiap sesi.

Saat mulai, petugas mengisi Qty PO dan Qty masuk gudang. Target waktu QC dan Packing dihitung dari Qty masuk gudang. Kalau sesi lama hanya punya qty awal, nilai itu dibaca sebagai Qty PO, dan Qty masuk gudang yang belum ada memakai Qty PO. Kalau sesi dikerjakan bersama, target waktu dibagi jumlah orang. Contoh: Packing qty masuk gudang 1.000 untuk 1 orang = 20 menit, untuk 2 orang = 10 menit. QC Hijau qty masuk gudang 1.000 untuk 1 orang = 30 menit, untuk 2 orang = 15 menit.

Saat Packing selesai, form dibuka dengan 1 baris. Tombol `+ Tambah Packing` menambah baris sebanyak yang dibutuhkan. Tiap baris berisi Jumlah Pack, Jumlah Per Pack, dan Keterangan. Hasilnya tampil sebagai total pack dan pcs, dengan rincian tiap baris. Insheet tetap diisi terpisah: berapa pack dan 1 pack-nya berapa.

Kalau sesi sedang Hold, petugas bisa mulai barang lain. Sesi Hold baru bisa dilanjutkan setelah sesi yang sedang berjalan diselesaikan atau di-Hold, supaya satu orang tidak punya dua timer berjalan bersamaan.

## Berkas tablet

`uji-coba-qc-packing.html` bisa dibuka langsung di browser. Berkas itu menyimpan data di perangkat yang membukanya.
