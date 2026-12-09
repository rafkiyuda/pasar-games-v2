# Pasar Games v2 · Prototipe Akun CBN

Prototipe web untuk DIG IN HIMSISFO 2026: PRISM, tim OneShot. Tampilan mengikuti pasargames.id (header hitam, aksen kuning, checkout bernomor 1 → 2 → $), lalu ditambah perbaikan dan fitur dari solusi kami. Gambar game dan banner dimuat langsung dari pasargames.id. Semua data, harga, dan pembayaran di sini hanya simulasi.

**Demo:** https://rafkiyuda.github.io/pasar-games-v2/

## Fitur

| Halaman | Isi |
|---|---|
| Beranda | Banner harga member CBN, Mabar VIP, dan DramaHits; daftar game populer, top up, voucher, keamanan digital, streamer yang sedang live, dan berita |
| Checkout `#/produk/mlbb` | Checkout satu halaman: cek nickname sebelum bayar, ID tersimpan, paket dengan harga coret, Hemat %, dan Poin Prioritas Mabar, Bundle Mabar dengan tiket, pembayaran, potongan Cybro Poin, ringkasan sticky |
| Status `#/status/:id` | Lacak pesanan langkah demi langkah, garansi pasti masuk, Beli lagi |
| Masuk `#/masuk` | Akun CBN: nomor pelanggan atau HP + OTP (demo: `123456`) |
| Akun `#/akun` | Benefit aktif, Grup Keluarga (undang lewat WhatsApp, profil anak), Notifikasi Orang Tua, Cybro Poin Rumah |
| Mabar VIP `#/mabar` | Tier prioritas Reguler/Silver/Gold/Diamond, booking streamer, tiket antrean, aturan 50% slot umum |
| Pesanan `#/riwayat` | Riwayat dan Beli lagi |

Coba alur notifikasi orang tua: masuk, ganti profil ke **Dimas** lewat tombol profil, top up, lalu buka **Akun → Notifikasi**.

## Menjalankan

Situs statis tanpa build. Buka `index.html`, atau jalankan `python3 -m http.server` lalu buka `localhost:8000`.

Ikon: Microsoft Fluent Emoji 3D (lisensi MIT). Nama streamer dan logo game tidak memakai aset asli.
