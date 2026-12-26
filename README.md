# Input QC dan Packing

Web uji coba untuk absen pagi, input QC, input Packing, Ready Kirim, Pengiriman, dan dashboard rekap.

Alamat uji coba: https://input-qc-packing.vercel.app/

## Menjalankan lokal

```bash
npm install
npm start
```

Buka `http://127.0.0.1:4173`.

Versi lokal menyimpan data di folder `.data` pada komputer yang menjalankan aplikasi. Versi yang di-host memakai penyimpanan bersama, jadi isian tidak ikut tersimpan di repositori ini.

Di versi yang di-host, perubahan dari perangkat lain muncul sendiri dalam waktu sekitar 10 detik, dan langsung saat ada isian, halaman dibuka lagi, atau tombol `Segarkan` diklik. Status di atas halaman menunjukkan apakah data sedang tersambung, misalnya `Live · sinkron 10.12`.

Kalau penyimpanan bersama sedang gangguan, halaman menampilkan pemberitahuan dan tetap memakai data yang sudah tersimpan di perangkat itu. Dashboard Rekap tidak dihapus. Dashboard Rekap dibuka pada hari ini menurut waktu WIB. Tombol `Hari ini`, `Kemarin`, dan `Semua`, serta pemilih tanggal, dipakai untuk melihat pekerjaan pada hari tertentu. Ringkasan di atas menampilkan sesi selesai, sesi jalan atau hold, hasil QC, dan hasil packing. Tabel dibuka lewat `Rekap per Orang` atau `Rekap per No NS`. Klik No NS untuk melihat rincian tiap sesi.

Di Input QC dan Input Packing ada daftar Forecast Barang Masuk. Daftar itu dibuka pada barang yang masuk hari ini menurut waktu WIB. Tiap barang menampilkan foto produk. Klik foto untuk memperbesar. Tombol `Hari ini`, `Kemarin`, `Semua`, dan pemilih tanggal dipakai untuk melihat hari lain. No NS memakai format Printhink: `NS` langsung diikuti angka, tanpa strip, contoh `NS148466`. Kalau diketik `ns-148466`, `NS - 148466`, atau `148466`, isian dirapikan menjadi `NS148466`. Sesi lama yang masih memakai strip tetap terbaca dan tercocokkan. Klik satu barang untuk menampilkan kartu barang terpilih dan mengisi No NS, Qty PO, dan Qty masuk gudang. Setelah itu tinggal pilih nama petugas, lalu klik Mulai. Tombol `Ganti / Input Manual` mengembalikan isian manual. Kalau daftar tersimpan kosong, aplikasi menampilkan cadangan barang masuk hari ini yang fotonya sudah tersedia.

No NS masuk ke tab `Ready Kirim` hanya setelah Input QC dan Input Packing sama-sama selesai. Kalau baru selesai salah satunya, No NS itu belum tampil di tab ini. Tab itu menampilkan satu baris per No NS, dengan foto, produk, customer, sales, hasil QC, dan hasil packing. Filter tanggal dan pencarian ada di satu baris, bersama tombol `Export CSV`. Ringkasannya menampilkan jumlah NS Ready Kirim dan total pack siap kirim. Data yang sama tetap tercatat di Dashboard Rekap. Di tiap baris ada tombol `Atur Pengiriman` untuk mencatat Request Sales, nama Sales, No Surat Jalan dari Finance, serta Kontak 1, No HP, Kontak 2, Alamat Pengiriman, dan Catatan Alamat. Request Sales bisa disimpan lebih dulu tanpa No Surat Jalan. Field itu disimpan terpisah supaya nanti bisa disambungkan dari data Sales dan Finance di Printhink.

Tab `Surat Jalan (Finance)` memakai data pengiriman yang sama. Begitu Sales me-request barang Ready Kirim, baris itu muncul di tab ini dengan status `Perlu Terbit SJ`, dan di tab Pengiriman dengan status `Menunggu SJ Finance`. Finance mengisi nomor Surat Jalan lalu menekan `Terbitkan SJ`. Setelah itu status di tab Finance menjadi `SJ Terbit`, dan tab Pengiriman langsung menampilkan nomor SJ serta mengaktifkan `Tandai Terkirim`. Field yang disimpan per No NS adalah `requestSales`, `namaRequestSales`, `requestIso`, `noSuratJalan`, `sjIso`, `statusSj` (`perlu`, `terbit`, atau `terkirim`), `statusKirim`, serta data penerima. Field itu disiapkan supaya nanti bisa disambungkan ke modul Finance > Surat Jalan di Printhink.

Tab `Pengiriman` menampilkan No NS yang sudah Ready Kirim dan sudah di-request Sales, termasuk yang belum punya Surat Jalan. Tabelnya memakai 4 kolom: Waktu, Penerima & Alamat Kirim, Surat Jalan, dan Pengiriman Produk. Barang tanpa SJ berstatus `Menunggu SJ Finance`, kolom Surat Jalan menulis `Belum ada SJ`, dan tombol `Tandai Terkirim` tidak bisa diklik sampai SJ Finance diisi lewat `Input SJ Finance`. Setelah SJ terisi, kolom Surat Jalan menampilkan nomor SJ dan tombol itu aktif. Kartu Pengiriman Produk menampilkan anggaran packing, anggaran kirim, realisasi ongkir, dan sisa ongkir. Sisa ongkir dihitung dari anggaran kirim dikurangi realisasi ongkir. Nilai itu bisa diisi di `Atur Pengiriman`, lewat `Ubah Anggaran`, atau saat konfirmasi `Tandai Terkirim`. Ringkasannya menampilkan jumlah Menunggu SJ Finance, Siap Dikirim, dan Terkirim. Filter tanggal, status, pencarian, dan `Export CSV` ada di tab itu.

Saat mulai, petugas mengisi Qty PO dan Qty masuk gudang. Target waktu QC dan Packing dihitung dari Qty masuk gudang. Kalau sesi lama hanya punya qty awal, nilai itu dibaca sebagai Qty PO, dan Qty masuk gudang yang belum ada memakai Qty PO. Kalau sesi dikerjakan bersama, target waktu dibagi jumlah orang. Contoh: Packing qty masuk gudang 1.000 untuk 1 orang = 20 menit, untuk 2 orang = 10 menit. QC Hijau qty masuk gudang 1.000 untuk 1 orang = 30 menit, untuk 2 orang = 15 menit.

Saat Packing selesai, form dibuka dengan 1 baris. Tombol `+ Tambah Packing` menambah baris sebanyak yang dibutuhkan. Tiap baris berisi Jumlah Pack, Jumlah Per Pack, dan Keterangan. Hasilnya tampil sebagai total pack dan pcs, dengan rincian tiap baris. Insheet tetap diisi terpisah: berapa pack dan 1 pack-nya berapa.

Kalau sesi sedang Hold, petugas bisa mulai barang lain. Sesi Hold baru bisa dilanjutkan setelah sesi yang sedang berjalan diselesaikan atau di-Hold, supaya satu orang tidak punya dua timer berjalan bersamaan.

## Berkas tablet

`uji-coba-qc-packing.html` bisa dibuka langsung di browser. Berkas itu menyimpan data di perangkat yang membukanya.
