# GasKita – E-Commerce Gas LPG

Website toko gas LPG (3 kg, 5,5 kg, 12 kg) dengan HTML, CSS, dan Vanilla JavaScript. Tanpa framework, tanpa backend, tanpa API berbayar.

## Menjalankan
- Buka `index.html` langsung di browser (toko) dan `admin.html` (admin), atau
- Jalankan server lokal: `python3 -m http.server 8000` lalu buka http://localhost:8000

## Admin (demo)
Username `admin`, password `admin123`. Autentikasi memakai localStorage dan **hanya untuk demonstrasi, bukan keamanan produksi**. Untuk produksi gunakan backend dengan autentikasi sungguhan.

## Fitur
- Tukar gas: pelanggan memilih "Tukar gas" (harga isi saja, bawa tabung kosong) atau "Beli baru". Harga tukar diatur per produk di Admin (0 = nonaktif).
- Toko: daftar produk, pencarian, filter jenis, detail, keranjang (ubah/hapus jumlah), checkout dengan validasi, diantar/ambil di toko, kirim pesanan via WhatsApp, cek status pesanan, artikel, testimoni.
- Admin: kelola produk (harga, stok, foto), pesanan (detail, ubah status, hapus), artikel, dan pengaturan toko.
- Three.js (CDN) dipakai untuk tabung 3D di hero. Jika gagal dimuat, tampil ilustrasi SVG.

## Catatan penting
- Data tersimpan di localStorage browser masing-masing. Pesanan pelanggan tidak otomatis muncul di perangkat admin lain. Untuk itu diperlukan backend; pesanan tetap sampai ke toko lewat WhatsApp.
- Stok berkurang saat pesanan dibuat dan tidak otomatis kembali jika pesanan dihapus.
- GasKita bukan pangkalan resmi atau penyalur LPG bersubsidi kecuali sudah diverifikasi. Sesuaikan harga LPG 3 kg dengan aturan wilayah. Semua pesanan menunggu konfirmasi toko.
- Ganti nomor WhatsApp, alamat, dan jam operasional di Admin > Pengaturan toko. Testimoni di halaman utama adalah contoh.

## Deploy
- Vercel: impor folder, framework "Other", tanpa build.
- Netlify: drag-and-drop folder atau hubungkan repo (`netlify.toml` sudah disiapkan).
- GitHub Pages: file `.nojekyll` sudah ada.
