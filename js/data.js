// Data simulasi untuk prototipe. Harga dan nama streamer bukan data nyata.
window.PG = (() => {
  const games = [
    { id: "mlbb", name: "Mobile Legends: Bang Bang", short: "ML", pub: "Moonton", cat: "topup", cur: "Diamond", server: true, idLabel: "User ID", popular: true, mabar: true, c: ["#1e3a8a", "#2563eb"] },
    { id: "ff", name: "Free Fire", short: "FF", pub: "Garena", cat: "topup", cur: "Diamond", server: false, idLabel: "Player ID", popular: true, c: ["#9a3412", "#f97316"] },
    { id: "pubgm", name: "PUBG Mobile (Indonesia)", short: "PB", pub: "Level Infinite", cat: "topup", cur: "UC", server: false, idLabel: "Character ID", popular: true, c: ["#713f12", "#eab308"] },
    { id: "hok", name: "Honor of Kings", short: "HK", pub: "Level Infinite", cat: "topup", cur: "Token", server: false, idLabel: "Player ID", popular: true, c: ["#581c87", "#a855f7"] },
    { id: "valo", name: "Valorant", short: "VL", pub: "Riot Games", cat: "topup", cur: "VP", server: false, idLabel: "Riot ID", popular: true, c: ["#7f1d1d", "#ef4444"] },
    { id: "codm", name: "Call of Duty Mobile", short: "CD", pub: "Activision", cat: "topup", cur: "CP", server: false, idLabel: "Open ID", popular: true, c: ["#1f2937", "#6b7280"] },
    { id: "tft", name: "Teamfight Tactics Mobile", short: "TF", pub: "Riot Games", cat: "topup", cur: "Coin", server: false, idLabel: "Riot ID", c: ["#0f766e", "#2dd4bf"] },
    { id: "sd", name: "Speed Drifters", short: "SD", pub: "Garena", cat: "topup", cur: "Diamond", server: false, idLabel: "Player ID", c: ["#1e40af", "#38bdf8"] },
    { id: "rox", name: "Ragnarok X", short: "RX", pub: "Gravity", cat: "topup", cur: "Diamond", server: true, idLabel: "ID Number", c: ["#831843", "#ec4899"] },
    { id: "rev", name: "Revelation: Infinite Journey", short: "RV", pub: "NetEase", cat: "topup", cur: "Jade", server: true, idLabel: "Role ID", c: ["#134e4a", "#14b8a6"] },
    { id: "pb", name: "Point Blank Cash", short: "PB", pub: "Zepetto", cat: "voucher", cur: "PB Cash", server: false, idLabel: "Email penerima kode", popular: true, c: ["#3f6212", "#84cc16"] },
    { id: "gameon", name: "GameOn Voucher", short: "GO", pub: "GameOn", cat: "voucher", cur: "Saldo", server: false, idLabel: "Email penerima kode", c: ["#164e63", "#06b6d4"] },
  ];

  // Generator paket: jumlah, harga normal, diskon kecil, label, poin prioritas Mabar
  const tiers = [
    [12, 3800], [28, 8500], [86, 24000], [172, 47000], [257, 70000], [344, 92000], [429, 115000], [878, 230000],
  ];
  function bundles(game) {
    return tiers.map(([q, p], i) => {
      const qty = game.cur === "UC" ? Math.round(q * 0.7) : game.cur === "VP" ? q * 5 : q;
      const orig = Math.round(p * 1.08 / 100) * 100;
      const b = { id: `${game.id}-${i}`, qty, bonus: i >= 3 ? Math.round(qty * 0.05) : 0, price: p, orig, prio: i >= 5 ? 3 : i >= 3 ? 2 : i >= 2 ? 1 : 0 };
      if (i === 2) b.label = "Terlaris";
      if (i === 4) b.label = "Paling Hemat";
      if (game.mabar && i === 4) { b.name = "Bundle Mabar"; b.ticket = 1; b.label = "Bonus Mabar VIP"; }
      if (game.mabar && i === 6) { b.name = "Bundle Sultan"; b.ticket = 2; }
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
    { id: "s1", name: "SuhuLingNoCam", hero: "Spesialis Ling", tier: "B", viewers: 1100, price: 10000, live: true, slots: 8, rating: 4.9 },
    { id: "s2", name: "KakFannyRank", hero: "Spesialis Fanny", tier: "B", viewers: 860, price: 12000, live: true, slots: 6, rating: 4.8 },
    { id: "s3", name: "TankKalem", hero: "Roamer Tigreal", tier: "C", viewers: 420, price: 7000, live: false, slots: 10, rating: 4.7, next: "19.00" },
    { id: "s4", name: "MageGaming88", hero: "Mid Lane Valir", tier: "C", viewers: 338, price: 8000, live: true, slots: 5, rating: 4.6 },
    { id: "s5", name: "ShowmatchCBN", hero: "Tim esports mitra CBN", tier: "A", viewers: 5200, price: 15000, live: false, slots: 4, rating: 5.0, next: "Sabtu 20.00" },
  ];

  const news = [
    { t: "Jadwal CBN Championship Series Musim Baru", d: "3 Des 2026", tag: "Esports" },
    { t: "Tips Aman Top Up: Cek Nickname Sebelum Bayar", d: "1 Des 2026", tag: "Tips" },
    { t: "Cara Pakai Cybro Poin untuk Potongan Top Up", d: "28 Nov 2026", tag: "Promo" },
  ];

  const security = [
    { name: "Mobile Security", price: 99000 },
    { name: "Mobile Security Plus + VPN", price: 149000 },
    { name: "Maximum Security", price: 299000 },
    { name: "ID Protection", price: 129000 },
  ];

  return { games, bundles, pays, streamers, news, security };
})();
