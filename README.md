# Input QC dan Packing

Web uji coba untuk absen pagi, input QC, input Packing, dan dashboard rekap.

Alamat uji coba: https://input-qc-packing.vercel.app/

## Menjalankan lokal

```bash
npm install
npm start
```

Buka `http://127.0.0.1:4173`.

Versi lokal menyimpan data di folder `.data` pada komputer yang menjalankan aplikasi. Versi yang di-host memakai penyimpanan bersama, jadi isian tidak ikut tersimpan di repositori ini.

Di versi yang di-host, perubahan dari perangkat lain muncul sendiri dalam beberapa detik. Status di atas halaman menunjukkan apakah data sedang tersambung, misalnya `Live · sinkron 10.12`. Tombol `Segarkan` mengambil data terbaru secara manual.

## Berkas tablet

`uji-coba-qc-packing.html` bisa dibuka langsung di browser. Berkas itu menyimpan data di perangkat yang membukanya.
