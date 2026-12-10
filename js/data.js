// Data prototipe Pasar Games v2. Harga dan data pesanan adalah simulasi.
window.PG = (() => {
  const U = "https://pasargames.id/live/wp-content/uploads/";
  const games = [
    { id: "mlbb", name: "Mobile Legends: Bang Bang", pub: "Moonton", cur: "Diamond", server: true, img: U + "2023/05/Mobile-legend.jpg", g: "#24304a", mabar: true },
    { id: "ff", name: "Free Fire", pub: "Garena", cur: "Diamond", img: U + "2021/11/Free-Fire.jpg", g: "#5a2328" },
    { id: "pubgm", name: "PUBG Mobile", pub: "Tencent", cur: "UC", img: U + "2024/08/UC-PUBGM-300x300.png", g: "#1f3d5c" },
    { id: "genshin", name: "Genshin Impact", pub: "HoYoverse", cur: "Genesis Crystal", server: true, g: "#1f5a4a" },
    { id: "hok", name: "Honor of Kings", pub: "Level Infinite", cur: "Token", img: U + "2024/08/Honor-of-Kings.png", g: "#5a5020" },
    { id: "valo", name: "Valorant", pub: "Riot Games", cur: "VP", img: U + "2023/05/valorant-1-300x300.png", g: "#4a2250" },
    { id: "codm", name: "Call of Duty Mobile", pub: "Activision", cur: "CP", img: U + "2023/05/Call-of-Duty.jpg", g: "#22372a" },
    { id: "pb", name: "Point Blank", pub: "Zepetto", cur: "PB Cash", img: U + "2023/05/Point-Blank-1.jpg", g: "#3b2a5a" },
    { id: "tft", name: "Teamfight Tactics Mobile", pub: "Riot Games", cur: "Coin", img: U + "2024/08/teamfight-tactics-mobile-300x300.png", g: "#1e2a33" },
    { id: "sd", name: "Speed Drifters", pub: "Garena", cur: "Diamond", img: U + "2023/05/Speed-Drifter-300x300.jpg", g: "#1d3557" },
    { id: "rev", name: "Revelation: Infinite Journey", pub: "NetEase", cur: "Jade", server: true, img: U + "2024/08/Revelation-infinite-journey-300x300.png", g: "#5a3a1f" },
    { id: "rox", name: "Ragnarok X", pub: "Gravity", cur: "Diamond", server: true, img: U + "2024/08/ragnarok-X-300x300.png", g: "#1f5a35" },
  ];

  // Paket Mobile Legends mengikuti desain Figma tim: [nama/jumlah, harga, label, tampil di Terlaris]
  const ml = [
    ["Weekly Diamond Pass", 31499, "Terlaris", true], [59, 15900, "Hemat", true], [170, 42900, null, true], [257, 63800, null, true],
    [12, 3300], [28, 7600], [44, 11900], [86, 22900], [144, 36900], [344, 85400], [429, 106400], [514, 127200], [706, 172900], [878, 213900], [2195, 529000], ["Twilight Pass", 149000],
  ];
  function packages(g) {
    const v = g.cur === "VP";
    const list = g.id === "mlbb" ? ml : [[v ? 125 : 50, 15000, "Hemat", true], [v ? 420 : 140, 42000, "Terlaris", true], [v ? 700 : 250, 70000, null, true], [v ? 1375 : 500, 135000, null, true], [v ? 2400 : 1000, 265000], [v ? 4000 : 2000, 525000]];
    return list.map(([q, price, tag, top], i) => ({ id: g.id + "-" + i, name: typeof q === "number" ? `${q.toLocaleString("id-ID")} ${g.cur}` : q, price, tag, top: !!top }));
  }

  const ewallets = ["GoPay", "OVO", "DANA", "ShopeePay", "LinkAja"];
  const banks = ["BCA", "BNI", "BRI", "Mandiri", "Permata"];
  const marts = ["Alfamart", "Indomaret"];

  const vouchers = [
    { t: "Voucher Google Play", d: "Kode dikirim instan ke email.", tag: "Segera hadir" },
    { t: "Steam Wallet", d: "Saldo Steam untuk akun Indonesia.", tag: "Segera hadir" },
    { t: "Garena Shells", d: "Untuk game-game Garena.", tag: "Segera hadir" },
  ];
  const promos = [
    { t: "Hemat QRIS", d: "Diskon biaya layanan dengan QRIS.", tag: "Contoh" },
    { t: "Pelanggan CBN Fiber", d: "Harga khusus untuk pelanggan internet rumah.", tag: "Masuk Akun CBN", href: "#/masuk" },
    { t: "Cybro Poin", d: "Kumpulkan poin dari setiap pembelian.", tag: "Lihat poin", href: "#/akun/poin" },
  ];
  const securityTips = [
    { t: "Cek alamat situs", d: "Pastikan alamat di browser adalah pasargames.id." },
    { t: "Jangan bagikan OTP", d: "Tim kami tidak pernah meminta password atau kode OTP." },
    { t: "Laporkan penipuan", d: "Hubungi Bantuan jika menemukan akun yang mengatasnamakan PasarGames." },
  ];
  const news = [
    { t: "Event baru Mobile Legends bulan ini", d: "Ringkasan event dan hadiah." },
    { t: "Cara aman top up game", d: "Tips memilih situs top up resmi." },
    { t: "Jadwal maintenance", d: "Info jadwal pemeliharaan sistem." },
  ];

  // Streamer fiktif untuk simulasi Mabar VIP
  const streamers = [
    { id: "s1", name: "SuhuLingNoCam", hero: "Spesialis Ling", viewers: 1100, price: 10000, live: true, slots: 8 },
    { id: "s2", name: "KakFannyRank", hero: "Spesialis Fanny", viewers: 860, price: 12000, live: true, slots: 6 },
    { id: "s3", name: "TankKalem", hero: "Roamer Tigreal", viewers: 420, price: 7000, live: false, slots: 10, next: "19.00" },
    { id: "s4", name: "MageGaming88", hero: "Mid Lane Valir", viewers: 338, price: 8000, live: true, slots: 5 },
  ];

  return { games, packages, ewallets, banks, marts, vouchers, promos, securityTips, news, streamers };
})();
