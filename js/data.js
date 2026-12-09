// Data prototipe. Gambar dan harga Mobile Legends mengikuti pasargames.id (Des 2026); lainnya simulasi.
window.PG = (() => {
  const U = "https://pasargames.id/live/wp-content/uploads/";
  const games = [
    { id: "pubgm", name: "UC PUBGM – INDONESIA", short: "PB", cat: "topup", cur: "UC", idLabel: "Player ID", popular: 1, img: U + "2024/08/UC-PUBGM-300x300.png", from: 87200, c: ["#713f12", "#eab308"] },
    { id: "hok", name: "Honor of Kings", short: "HK", cat: "topup", cur: "Token", idLabel: "Player ID", popular: 2, img: U + "2024/08/Honor-of-Kings.png", from: 15000, c: ["#581c87", "#a855f7"] },
    { id: "valo", name: "Valorant", short: "VL", cat: "topup", cur: "VP", idLabel: "Riot ID", popular: 3, img: U + "2023/05/valorant-1-300x300.png", from: 55000, c: ["#7f1d1d", "#ef4444"] },
    { id: "mlbb", name: "Mobile Legends: Bang Bang", short: "ML", cat: "topup", cur: "Diamond", server: true, idLabel: "Player ID", popular: 4, mabar: true, img: U + "2023/05/Mobile-legend.jpg", c: ["#1e3a8a", "#2563eb"],
      prices: [[12, 4000], [28, 9000], [44, 13500], [59, 17900], [144, 43800], [170, 51300], [257, 78100], [355, 107300], [374, 113500], [425, 128800], [601, 179000], [717, 213900], [875, 258300], [977, 289700], [1672, 496000], [1750, 516500], [2199, 618900], [2382, 674200], [2904, 852800], [4020, 1122700], [4830, 1347100], ["Weekly Diamond Pass", 32200]] },
    { id: "pbz", name: "Point Blank", short: "PB", cat: "topup", cur: "PB Cash", idLabel: "User ID", popular: 5, img: U + "2023/05/Point-Blank-1.jpg", from: 9500, c: ["#3f6212", "#84cc16"] },
    { id: "codm", name: "Call of Duty Mobile", short: "CD", cat: "topup", cur: "CP", idLabel: "Open ID", popular: 6, img: U + "2023/05/Call-of-Duty.jpg", from: 10000, c: ["#1f2937", "#6b7280"] },
    { id: "ff", name: "Free Fire", short: "FF", cat: "topup", cur: "Diamond", idLabel: "Player ID", popular: 7, img: U + "2021/11/Free-Fire.jpg", from: 3000, c: ["#9a3412", "#f97316"] },
    { id: "tft", name: "Teamfight Tactics Mobile", short: "TF", cat: "topup", cur: "Coin", idLabel: "Riot ID", img: U + "2024/08/teamfight-tactics-mobile-300x300.png", from: 59300, c: ["#0f766e", "#2dd4bf"] },
    { id: "sd", name: "Speed Drifters", short: "SD", cat: "topup", cur: "Diamond", idLabel: "Player ID", img: U + "2023/05/Speed-Drifter-300x300.jpg", from: 2000, c: ["#1e40af", "#38bdf8"] },
    { id: "rev", name: "Revelation: Infinite Journey", short: "RV", cat: "topup", cur: "Jade", server: true, idLabel: "Role ID", img: U + "2024/08/Revelation-infinite-journey-300x300.png", from: 9200, c: ["#134e4a", "#14b8a6"] },
    { id: "rox", name: "Ragnarok X – ID Number", short: "RX", cat: "topup", cur: "Diamond", server: true, idLabel: "ID Number", img: U + "2024/08/ragnarok-X-300x300.png", from: 77700, c: ["#831843", "#ec4899"] },
    { id: "pbcash", name: "Point Blank Cash", short: "PB", cat: "voucher", cur: "PB Cash", idLabel: "Email penerima kode", img: U + "2023/05/PB-Cash-300x300.jpg", from: 9500, c: ["#111", "#444"] },
    { id: "gameon", name: "GameOn", short: "GO", cat: "voucher", cur: "Saldo", idLabel: "Email penerima kode", img: U + "2023/05/Game-On-300x300.jpg", from: 15000, c: ["#164e63", "#06b6d4"] },
  ];

  const security = [
    { name: "Mobile Security Plus + VPN", img: U + "2026/02/Mobile-Security-Plus-VPN-300x300.png", price: 16200 },
    { name: "Mobile Security", img: U + "2026/02/Mobile-Security-300x300.png", price: 10500 },
    { name: "Maximum Security Plus + VPN", img: U + "2026/02/Maximum-Security-Plus-VPN-300x300.png", price: 16200 },
    { name: "Maximum Security", img: U + "2026/02/Maximum-Security-300x300.png", price: 10500 },
    { name: "ID Protection", img: U + "2026/02/ID-Protection-300x300.png", price: 7000 },
    { name: "Device Security Pro", img: U + "2026/02/device-security-300x300.png", price: 22750 },
  ];

  const banners = [
    U + "2026/12/Banner-highlights-pasargames-1.jpg",
    U + "2026/12/Banner-highlights-pasargames-1920x500-pxA-1.jpg",
    U + "2026/07/Banner-DENSPLAY_PASAR-GAMES-LEVEL-UP-GAMING-highlights.jpg",
  ];

  const news = [
    { t: "Jadwal IESF WEC 2026: Daftar Lengkap Pertandingan Semua Game", img: U + "2026/12/indonesia-jadi-tuan-rumah-wec-iesf-2026-1790226420047_169-1024x575.webp" },
    { t: "M8 World Championship 2027 Hadirkan Kursi Gaming Eksklusif Todak", img: U + "2026/12/052f452d5e8d6e3daae3b1e924774d0c-1024x576.jpeg" },
    { t: "3 Keunikan Dori MLBB, Hero Mage Baru di Season 43", img: U + "2026/12/Screenshot_20261202_214435_com_instagram_android_MediaExternalUrlHandlerActivity-1788840127-1024x686.webp" },
    { t: "Rumor Kiboy ke RRQ Hoshi Makin Kencang, Ini Faktanya!", img: U + "2026/12/Gemini_Generated_Image_zhykhgzhykhgzhyk-1024x572.jpg" },
  ];

  // Paket umum untuk game selain ML (simulasi, harga mulai dari harga terendah di situs)
  const mult = [1, 2.2, 3.4, 7, 14, 21, 35, 70];
  function bundles(g) {
    const base = g.prices || mult.map((m, i) => [Math.round(([12, 25, 40, 80, 160, 250, 400, 800][i]) * (g.cur === "UC" ? 0.75 : g.cur === "VP" ? 5 : 1)), Math.round((g.from || 10000) * m / 100) * 100]);
    return base.map(([q, p], i) => {
      const pass = typeof q === "string";
      const b = { id: `${g.id}-${i}`, label: pass ? q : `${q.toLocaleString("id-ID")} ${g.cur}`, qty: q, price: p, prio: pass ? 1 : p >= 200000 ? 3 : p >= 75000 ? 2 : p >= 40000 ? 1 : 0 };
      if (g.mabar && q === 257) { b.tag = "Bundle Mabar"; b.ticket = 1; }
      if (g.mabar && q === 875) { b.tag = "Bundle Sultan"; b.ticket = 2; }
      if (g.mabar && q === 144) b.tag = "Terlaris";
      return b;
    });
  }

  const pays = [
    { id: "qris", name: "QRIS", note: "Semua e-wallet & m-banking", fee: 0 },
    { id: "gopay", name: "GoPay", note: "Langsung dari aplikasi", fee: 0 },
    { id: "ovo", name: "OVO", note: "Konfirmasi di aplikasi", fee: 0 },
    { id: "dana", name: "DANA", note: "Konfirmasi di aplikasi", fee: 0 },
    { id: "spay", name: "ShopeePay", note: "Konfirmasi di aplikasi", fee: 0 },
    { id: "va", name: "Virtual Account", note: "BCA, BNI, BRI, Mandiri", fee: 2500 },
  ];

  // Streamer fiktif untuk simulasi Mabar VIP
  const streamers = [
    { id: "s1", name: "SuhuLingNoCam", hero: "Spesialis Ling", viewers: 1100, price: 10000, live: true, slots: 8, rating: 4.9 },
    { id: "s2", name: "KakFannyRank", hero: "Spesialis Fanny", viewers: 860, price: 12000, live: true, slots: 6, rating: 4.8 },
    { id: "s3", name: "TankKalem", hero: "Roamer Tigreal", viewers: 420, price: 7000, live: false, slots: 10, rating: 4.7, next: "19.00" },
    { id: "s4", name: "MageGaming88", hero: "Mid Lane Valir", viewers: 338, price: 8000, live: true, slots: 5, rating: 4.6 },
    { id: "s5", name: "ShowmatchCBN", hero: "Tim esports mitra CBN", viewers: 5200, price: 15000, live: false, slots: 4, rating: 5.0, next: "Sabtu 20.00" },
  ];

  return { U, games, bundles, pays, streamers, news, security, banners, logo: U + "2023/09/PG_Logo_transp_125x40.png" };
})();
