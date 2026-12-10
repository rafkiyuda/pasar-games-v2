# PasarGames v2 · Prototipe tim OneShot

Prototipe web untuk DIG IN HIMSISFO 2026: PRISM. Tampilan mengikuti design system Figma tim (tema gelap, aksen kuning #FFC400, font Jost, ikon gaya Lucide), lalu ditambah fitur Akun CBN dari solusi kami. Data, harga, dan pembayaran hanya simulasi.

## Alur utama
- **Beranda**: pencarian, tab Top Up/Voucher/Promo, Game Populer, ajakan masuk Akun CBN, Mabar VIP.
- **Checkout satu halaman** (`#/produk/mlbb`): 1 Data Akun → 2 Pilih Paket → 3 Bayar, nickname dicek otomatis, ID tersimpan, ringkasan pesanan sticky, kode promo (`CBNRUMAH`), tombol Sebelum/Sesudah.
- **Pembayaran**: QRIS dengan hitung mundur, e-wallet, VA, minimarket, dan demo waktu habis.
- **Status pesanan**: Dibayar → Diproses → Berhasil, simulasi gagal → kirim ulang → refund otomatis, bukti transaksi, ulasan.
- **Riwayat & Cek Transaksi**: filter status, Beli Lagi terisi otomatis, kelola ID game tersimpan.
- **Akun CBN** (`#/masuk`, OTP demo `123456`): Benefit rumah, Grup Keluarga, Notifikasi orang tua, Cybro Poin, Mabar VIP.

Coba notifikasi orang tua: masuk → avatar → Ganti profil → Dimas → top up → kembali ke Budi → Akun → Notifikasi.

## Menjalankan
Situs statis tanpa build: buka `index.html`, atau deploy repo ini ke Vercel/GitHub Pages tanpa pengaturan tambahan.
