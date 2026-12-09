/* Pasar Games v2: klon tampilan pasargames.id + fitur Akun CBN, Mabar VIP, Cybro Poin. */
(() => {
  const { games, bundles, pays, streamers, news, security, banners, logo } = window.PG;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $("#app");
  if (/[?&]ss\b/.test(location.search)) document.body.classList.add("ss");
  const rp = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
  const ic = (n, cls = "ic") => `<img class="${cls}" src="assets/icons/${n}.png" alt="" />`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Gambar dari pasargames.id, dengan cadangan kotak gradasi bila gagal dimuat
  const thumb = (g, cls = "thumb") => `<div class="${cls}" style="--g1:${g.c ? g.c[0] : "#7a0d12"};--g2:${g.c ? g.c[1] : "#d71920"}" data-i="${esc(g.short || g.name.slice(0, 2))}"><img src="${g.img}" alt="${esc(g.name)}" loading="lazy" onerror="this.remove()" /></div>`;

  // Logo dengan cadangan teks
  const logoHtml = `<span class="logo-fb"><i>PG</i><b>PASAR<br/>GAMES</b></span>`;
  ["#logoImg", "#footLogo"].forEach((s) => { const im = $(s); im.onerror = () => { im.outerHTML = logoHtml; }; im.src = logo; });

  /* ---------- State ---------- */
  const KEY = "pg-v2-state";
  const fresh = () => ({
    user: null, profile: "owner", points: 12450, prio: 0, orders: [], tickets: [], notifs: [], savedIds: {},
    family: [
      { id: "owner", name: "Budi", role: "Pemilik akun", type: "owner" },
      { id: "sari", name: "Sari", role: "Anggota rumah", type: "member" },
      { id: "dimas", name: "Dimas", role: "Profil anak · 15 th", type: "child" },
    ],
  });
  let S;
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { S = fresh(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  const isCbn = () => !!S.user;
  const who = () => S.family.find((f) => f.id === S.profile) || S.family[0];
  const tierOf = (p) => (p >= 6 ? "Diamond" : p >= 3 ? "Gold" : p >= 1 || isCbn() ? "Silver" : "Reguler");
  const tierWindow = { Reguler: "saat live dimulai", Silver: "3 jam sebelum sesi", Gold: "6 jam sebelum sesi", Diamond: "12 jam sebelum sesi" };
  const member = (p) => (isCbn() ? Math.round(p * 0.95 / 100) * 100 : p);

  function toast(msg) { const t = $("#toast"); t.innerHTML = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  function modal(html) { $("#modalCard").innerHTML = html; $("#modal").hidden = false; }
  function closeModal() { $("#modal").hidden = true; }
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal" || e.target.closest("[data-close]")) closeModal(); });
  function notifyParent(text) { if (who().type === "child") S.notifs.unshift({ text, at: new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) }); }
  const heading = (t, cls = "") => `<h2 class="px ${cls}">${t}</h2>`;
  const pill = (href, t) => `<div class="pill-wrap"><a class="pill" href="${href}"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M3 4h2l2.4 11h10.2L20 7H7" fill="none" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/><circle cx="9" cy="19.5" r="1.6" fill="#111"/><circle cx="17" cy="19.5" r="1.6" fill="#111"/></svg>${t}</a></div>`;
  const card = (g) => `<a class="pcard" href="#/produk/${g.id}">${thumb(g)}<span>${esc(g.name)}</span></a>`;
  const secCard = (x) => `<a class="pcard" href="#/kategori/security"><div class="thumb" style="--g1:#7a0d12;--g2:#d71920" data-i="TM"><img src="${x.img}" alt="${esc(x.name)}" loading="lazy" onerror="this.remove()" /></div><span>${esc(x.name)}</span></a>`;

  /* ---------- Header ---------- */
  function renderTop() {
    const ta = $("#topActions");
    if (!isCbn()) ta.innerHTML = `<a class="btn-y sm" href="#/masuk">${ic("key", "ic-s")}<span class="hide-xs">Masuk&nbsp;</span>Akun CBN</a>`;
    else {
      const p = who();
      ta.innerHTML = `<a class="pts" href="#/akun/poin">${ic("coin", "ic-s")}${S.points.toLocaleString("id-ID")}</a>
        <button class="me" id="profileBtn">${ic(p.type === "child" ? "child" : "user", "ic-s")}<span>${esc(p.name)}</span><small>${p.type === "child" ? "ANAK" : "CBN"}</small></button>`;
      $("#profileBtn").onclick = () => {
        modal(`<h3>Ganti profil</h3><p class="muted">Satu rumah CBN, tiap anggota punya profil sendiri.</p>
          <div class="list">${S.family.map((f) => `<button class="row ${f.id === S.profile ? "on" : ""}" data-prof="${f.id}">${ic(f.type === "child" ? "child" : "user")}<span><b>${esc(f.name)}</b><small>${esc(f.role)}</small></span></button>`).join("")}</div>
          <div class="modal-actions"><a class="btn-o" href="#/akun" data-close>Kelola Akun CBN</a><button class="btn-o" id="logout">Keluar</button></div>`);
        $$("[data-prof]").forEach((b) => (b.onclick = () => { S.profile = b.dataset.prof; save(); closeModal(); route(); toast(`Profil aktif: <b>${esc(who().name)}</b>`); }));
        $("#logout").onclick = () => { S.user = null; S.profile = "owner"; save(); closeModal(); location.hash = "#/"; route(); };
      };
    }
    const cb = $("#childBanner");
    if (isCbn() && who().type === "child") { cb.hidden = false; cb.innerHTML = `${ic("bell", "ic-s")} Profil anak aktif: setiap top up dan booking Mabar VIP dikabarkan ke orang tua.`; } else cb.hidden = true;
    const parts = location.hash.split("/");
    const key = parts[1] === "kategori" ? parts[2] : parts[1];
    $$("#nav a").forEach((a) => a.classList.toggle("on", a.dataset.nav === key));
  }
  $("#burger").onclick = () => $("#nav").classList.toggle("open");
  $("#nav").addEventListener("click", () => $("#nav").classList.remove("open"));
  $("#searchBtn").onclick = () => { const d = $("#searchDrop"); d.hidden = !d.hidden; if (!d.hidden) $("#q").focus(); };
  $("#q").oninput = (e) => {
    const v = e.target.value.toLowerCase().trim();
    $("#qRes").innerHTML = v ? games.filter((g) => g.name.toLowerCase().includes(v)).map((g) => `<a href="#/produk/${g.id}">${esc(g.name)}</a>`).join("") || `<span>Tidak ditemukan</span>` : "";
  };
  $("#qRes").onclick = () => { $("#searchDrop").hidden = true; $("#q").value = ""; $("#qRes").innerHTML = ""; };
  $("#toTop").onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });

  /* ---------- Beranda ---------- */
  function home() {
    const pop = games.filter((g) => g.popular).sort((a, b) => a.popular - b.popular);
    const slides = [
      `<a class="slide own s-cbn" href="#/masuk"><div><span class="px">AKUN CBN</span><h3>Satu akun untuk seluruh rumah</h3><p>Harga member Pasar Games, DramaHits tanpa koin, dan Cybro Poin Rumah. Aktif otomatis dari tagihan CBN Fiber.</p><em>Masuk sekarang →</em></div>${ic("house", "slide-ic")}</a>`,
      `<a class="slide own s-mabar" href="#/mabar"><div><span class="px">MABAR VIP</span><h3>Main bareng streamer favorit</h3><p>Kasir dan antrean resmi. Tanpa gift, tanpa berbagi akun, refund otomatis bila sesi batal.</p><em>Lihat jadwal →</em></div>${ic("mic", "slide-ic")}</a>`,
      ...banners.map((b) => `<div class="slide img"><img src="${b}" alt="Banner Pasar Games" onerror="this.parentNode.classList.add('fb');this.remove()" /></div>`),
    ];
    app.innerHTML = `
      <section class="hero"><div class="slides" id="slides">${slides.join("")}</div>
        <button class="arr l" id="prev" aria-label="Sebelumnya">‹</button><button class="arr r" id="next" aria-label="Berikutnya">›</button>
        <div class="dots" id="dots">${slides.map((_, i) => `<i data-i="${i}"></i>`).join("")}</div></section>

      ${isCbn() ? `<section class="cbn-strip on"><div class="in">${ic("zap")}<div><b>Benefit rumah ${esc(S.user.name)} aktif</b><span>Harga member di semua game · DramaHits tanpa koin · Mabar VIP tier ${tierOf(S.prio)}</span></div><a class="btn-y sm" href="#/akun">Lihat benefit</a></div></section>`
        : `<section class="cbn-strip"><div class="in">${ic("house")}<div><b>Pelanggan CBN Fiber?</b><span>Masuk dengan Akun CBN: harga member, DramaHits gratis, dan Cybro Poin untuk seluruh rumah.</span></div><a class="btn-y sm" href="#/masuk">Masuk Akun CBN</a></div></section>`}

      <section class="populer"><div class="container">${heading("POPULER", "dark")}
        <div class="pop-row">${pop.map((g) => `<a class="popcard" href="#/produk/${g.id}">${thumb(g)}<span>${esc(g.name)}</span>${g.mabar ? `<em>Mabar VIP</em>` : ""}</a>`).join("")}</div></div></section>

      <section class="container sec">${heading(`MABAR VIP <sup class="new">BARU</sup>`)}
        <div class="streams">${streamers.slice(0, 4).map(streamCard).join("")}</div>${pill("#/mabar", "Semua Streamer")}</section>

      <section class="container sec">${heading("SECURITY")}<div class="grid">${security.map(secCard).join("")}</div>${pill("#/kategori/security", "Semua Security")}</section>

      <section class="container sec">${heading("TOP UP GAME")}
        <div class="grid">${["valo", "pubgm", "tft", "sd", "rev", "rox"].map((id) => games.find((g) => g.id === id)).map(card).join("")}</div>${pill("#/kategori/topup", "Semua Top Up Game")}</section>

      <section class="container sec">${heading("VOUCHER")}
        <div class="grid">${games.filter((g) => g.cat === "voucher").map(card).join("")}</div>${pill("#/kategori/voucher", "Semua Voucher")}</section>

      <section class="container sec">${heading("BERITA GAMES")}
        <div class="news">${news.map(newsCard).join("")}</div>${pill("#/berita", "Berita Game")}</section>`;
    carousel();
    bindBooking();
  }
  const newsCard = (n) => `<a class="ncard" href="#/berita"><div class="nimg"><img src="${n.img}" alt="" loading="lazy" onerror="this.remove()" /></div><b>${esc(n.t)}</b></a>`;
  function carousel() {
    const el = $("#slides"), n = el.children.length; let i = 0;
    const go = (k) => { i = (k + n) % n; el.style.transform = `translateX(-${i * 100}%)`; $$("#dots i").forEach((d, j) => d.classList.toggle("on", j === i)); };
    $("#prev").onclick = () => go(i - 1); $("#next").onclick = () => go(i + 1);
    $$("#dots i").forEach((d) => (d.onclick = () => go(+d.dataset.i)));
    go(0); clearInterval(carousel._t); carousel._t = setInterval(() => { if (document.body.contains(el)) go(i + 1); else clearInterval(carousel._t); }, 5000);
  }

  function kategori(cat) {
    const title = { topup: "TOP UP GAME", voucher: "VOUCHER", security: "SECURITY" }[cat] || "SEMUA GAME";
    const list = cat === "security" ? security.map(secCard).join("") : games.filter((g) => !cat || g.cat === cat).map(card).join("");
    app.innerHTML = `<section class="container sec">${heading(title)}<div class="grid">${list}</div></section>`;
  }
  function berita() { app.innerHTML = `<section class="container sec">${heading("BERITA GAMES")}<div class="news">${news.map(newsCard).join("")}</div></section>`; }
  function promo() {
    app.innerHTML = `<section class="container sec">${heading("PROMO")}<div class="promos">
      <div class="panel">${ic("house", "ic-l")}<h3>Harga member rumah CBN</h3><p>Potongan 5% di semua game untuk pelanggan CBN Fiber yang masuk dengan Akun CBN.</p><a class="btn-y" href="#/masuk">Masuk Akun CBN</a></div>
      <div class="panel">${ic("ticket", "ic-l")}<h3>Bundle Mabar</h3><p>Top up 257 Diamond Mobile Legends, dapat 1 tiket Mabar VIP dan Poin Prioritas.</p><a class="btn-y" href="#/produk/mlbb">Top up sekarang</a></div>
      <div class="panel">${ic("coin", "ic-l")}<h3>Cybro Poin Rumah</h3><p>Bayar tagihan, nonton DramaHits, dan top up untuk kumpulkan poin. Tukar jadi potongan checkout.</p><a class="btn-y" href="#/akun/poin">Lihat poin</a></div>
    </div></section>`;
  }

  /* ---------- Halaman produk (klon checkout Pasar Games + perbaikan) ---------- */
  function produk(id) {
    const g = games.find((x) => x.id === id); if (!g) return notFound();
    const bs = bundles(g);
    const saved = S.savedIds[g.id] || {};
    const st = { b: null, qty: 1, pay: "qris", usePts: false, nick: null, uid: saved.uid || "", srv: saved.srv || "", coupon: 0 };
    app.innerHTML = `
      <div class="container product">
        <div class="p-left">
          <div class="p-head">${thumb(g, "thumb p-img")}<div><h1>${esc(g.name)}</h1><p>Top up ${esc(g.name)} sekarang semakin mudah!</p></div></div>
          <div class="perks">
            <div>${ic("shield", "ic-s")}<span><b>Garansi pasti masuk</b>Gagal kirim? Dikirim ulang lalu refund otomatis.</span></div>
            <div>${ic("check", "ic-s")}<span><b>Nickname dicek sebelum bayar</b>Tidak ada lagi salah kirim ID.</span></div>
            <div>${ic("zap", "ic-s")}<span><b>Proses ±1 menit</b>Status pesanan bisa dilacak langkah demi langkah.</span></div>
            ${isCbn() ? `<div class="on">${ic("house", "ic-s")}<span><b>Harga member CBN aktif</b>Harga varian sudah dipotong 5%.</span></div>` : `<a href="#/masuk" class="cta">${ic("key", "ic-s")}<span><b>Pelanggan CBN? Masuk dulu</b>Dapat harga member dan Cybro Poin.</span></a>`}
            ${g.mabar ? `<div>${ic("medal", "ic-s")}<span><b>Poin Prioritas Mabar VIP</b>Tiap paket menambah poin antrean Mabar VIP.</span></div>` : ""}
          </div>
        </div>
        <div class="p-right">
          <div class="panel step"><i class="num">1</i><h4>PILIH VARIAN</h4>
            <div class="variants">${bs.map((b) => `<button class="var" data-b="${b.id}">${b.tag ? `<em>${b.tag}</em>` : ""}<span>${esc(b.label)}${typeof b.qty === "number" ? ` <img src="assets/icons/gem.png" alt="" />` : ""}</span><small>${rp(member(b.price))}</small></button>`).join("")}</div>
          </div>
          <div class="panel step"><i class="num">2</i><h4>INFORMASI GAME ANDA</h4>
            <label><i>${g.cat === "voucher" ? "Masukan email penerima kode voucher" : `Masukan ${esc(g.idLabel)} game Anda`}</i><input id="uid" value="${esc(st.uid)}" inputmode="${g.cat === "voucher" ? "email" : "numeric"}" /></label>
            ${g.server ? `<label><i>Masukan Server ID Game yang Anda gunakan</i><input id="srv" value="${esc(st.srv)}" inputmode="numeric" /></label>` : ""}
            ${g.cat === "topup" ? `<button class="btn-y sm" id="cek">Cek Nickname</button>` : ""}
            <div id="nick" class="nick"></div>
          </div>
          <div class="panel"><h3>Billing details</h3>
            ${isCbn() ? `<div class="linked">${ic("check", "ic-s")}Terhubung ke Akun CBN · bukti bayar dikirim ke WhatsApp dan email terdaftar</div>`
              : `<label>Email address <b class="req">*</b><input id="email" type="email" /></label>`}
          </div>
          <div class="panel"><p>If you have a coupon code, please apply it below.</p>
            <div class="coupon"><input id="cpn" placeholder="Coupon code" /><button class="btn-y sm" id="applyCpn">APPLY COUPON</button></div></div>
          <div class="panel step"><i class="num">$</i><h4>METODE PEMBAYARAN</h4>
            <div class="pays">${pays.map((p) => `<button class="pay ${p.id === st.pay ? "on" : ""}" data-p="${p.id}"><b>${p.name}</b><small>${p.note}${p.fee ? ` · biaya ${rp(p.fee)}` : ""}</small></button>`).join("")}</div>
            ${isCbn() ? `<label class="usepts"><input type="checkbox" id="usePts" /> Pakai Cybro Poin Rumah (saldo ${S.points.toLocaleString("id-ID")}, maks. potongan Rp 5.000)</label>` : ""}
          </div>
          <h3 class="yo">Your order</h3>
          <table class="order-t"><thead><tr><th>PRODUCT</th><th>QUANTITY</th><th>TOTAL</th></tr></thead><tbody id="ot"></tbody></table>
          <button class="btn-y block big" id="bayar">BAYAR SEKARANG</button>
          <p class="fine">${ic("shield", "ic-s")}Item dikirim ke ID yang sudah dicek. Gagal masuk = kirim ulang, lalu refund otomatis.</p>
        </div>
      </div>`;
    const B = () => bs.find((x) => x.id === st.b);
    function sum() {
      const b = B(), p = pays.find((x) => x.id === st.pay);
      if (!b) { $("#ot").innerHTML = `<tr><td colspan="2" class="r">CART SUBTOTAL</td><td>Rp 0</td></tr><tr><td colspan="2" class="r">ORDER TOTAL</td><td><b>Rp 0</b></td></tr>`; $("#bayar").disabled = true; $("#bayar").textContent = "PILIH VARIAN DULU"; return; }
      const sub = member(b.price) * st.qty, pts = st.usePts ? Math.min(5000, S.points) : 0, cp = st.coupon ? Math.min(st.coupon, sub) : 0;
      st.total = Math.max(0, sub + p.fee - pts - cp); st.pts = pts;
      $("#ot").innerHTML = `
        <tr><td>${esc(g.name)} – ${esc(b.label)}${st.nick ? `<small>ke ${esc(st.nick)}</small>` : ""}</td><td><span class="qty"><button id="qm">−</button><b>${st.qty}</b><button id="qp">+</button></span></td><td>${rp(sub)}</td></tr>
        ${isCbn() ? `<tr class="g"><td colspan="2" class="r">Harga member CBN</td><td>sudah termasuk</td></tr>` : ""}
        ${p.fee ? `<tr><td colspan="2" class="r">Biaya ${p.name}</td><td>${rp(p.fee)}</td></tr>` : ""}
        ${cp ? `<tr class="g"><td colspan="2" class="r">Kupon</td><td>−${rp(cp)}</td></tr>` : ""}
        ${pts ? `<tr class="g"><td colspan="2" class="r">Cybro Poin</td><td>−${rp(pts)}</td></tr>` : ""}
        ${g.mabar && b.prio ? `<tr class="v"><td colspan="2" class="r">Poin Prioritas Mabar${b.ticket ? ` + ${b.ticket * st.qty} tiket` : ""}</td><td>+${b.prio * st.qty}</td></tr>` : ""}
        <tr><td colspan="2" class="r">ORDER TOTAL</td><td><b>${rp(st.total)}</b></td></tr>`;
      $("#qm").onclick = () => { st.qty = Math.max(1, st.qty - 1); sum(); };
      $("#qp").onclick = () => { st.qty = Math.min(10, st.qty + 1); sum(); };
      $("#bayar").disabled = false; $("#bayar").textContent = `BAYAR ${rp(st.total)}`;
    }
    function checkId() {
      const uid = $("#uid").value.trim();
      if (g.cat === "voucher") { st.nick = /\S+@\S+\.\S+/.test(uid) ? uid : null; sum(); return; }
      if (!/^\d{5,}$/.test(uid) || (g.server && !$("#srv").value.trim())) { $("#nick").innerHTML = `<span class="bad">ID atau server belum lengkap. Cek di profil game kamu.</span>`; st.nick = null; sum(); return; }
      st.nick = "Player_" + uid.slice(-4); st.uid = uid; st.srv = g.server ? $("#srv").value.trim() : "";
      S.savedIds[g.id] = { uid: st.uid, srv: st.srv }; save();
      $("#nick").innerHTML = `<span class="good">${ic("check", "ic-s")}Nickname: <b>${esc(st.nick)}</b> · ID disimpan untuk pembelian berikutnya</span>`;
      sum();
    }
    if ($("#cek")) $("#cek").onclick = checkId;
    $("#uid").addEventListener("change", checkId);
    if (st.uid) checkId();
    $$(".var").forEach((el) => (el.onclick = () => { st.b = el.dataset.b; $$(".var").forEach((x) => x.classList.toggle("on", x === el)); sum(); }));
    $$(".pay").forEach((el) => (el.onclick = () => { st.pay = el.dataset.p; $$(".pay").forEach((x) => x.classList.toggle("on", x === el)); sum(); }));
    if ($("#usePts")) $("#usePts").onchange = (e) => { st.usePts = e.target.checked; sum(); };
    $("#applyCpn").onclick = () => { const c = $("#cpn").value.trim().toUpperCase(); if (c === "CBNRUMAH") { st.coupon = 2000; toast("Kupon CBNRUMAH dipakai: potongan Rp 2.000"); } else toast("Kupon tidak valid. Coba <b>CBNRUMAH</b>."); sum(); };
    sum();
    $("#bayar").onclick = () => {
      const b = B(); if (!b) return toast("Pilih varian dulu.");
      if (!st.nick) { checkId(); if (!st.nick) return toast(g.cat === "voucher" ? "Isi email penerima kode." : "Isi dan cek ID dulu supaya item tidak salah kirim."); }
      if (!isCbn() && !/\S+@\S+\.\S+/.test(($("#email") || {}).value || "")) return toast("Isi email untuk bukti pembayaran.");
      const id = "PG" + Date.now().toString().slice(-7);
      const o = { id, game: g.id, gname: g.name, item: b.label, qty: st.qty, total: st.total, to: st.nick, at: Date.now(), by: who().name, prio: g.mabar ? b.prio * st.qty : 0, tickets: (b.ticket || 0) * st.qty };
      S.orders.unshift(o);
      if (st.pts) S.points -= st.pts;
      if (isCbn()) S.points += Math.round(st.total / 1000);
      S.prio += o.prio;
      notifyParent(`${who().name} top up ${o.item} ${g.name} (${rp(o.total)})`);
      save(); location.hash = `#/status/${id}`;
    };
  }

  function status(id) {
    const o = S.orders.find((x) => x.id === id); if (!o) return notFound();
    const steps = ["Pembayaran diterima", "Pesanan diproses", "Item terkirim ke akun game"];
    app.innerHTML = `<div class="container narrow"><div class="panel">
      <div class="st-head">${ic("receipt", "ic-l")}<div><h3>Pesanan ${o.id}</h3><p>${esc(o.gname)} – ${esc(o.item)} × ${o.qty} · ke ${esc(o.to)} · ${rp(o.total)}</p></div></div>
      <ol class="timeline" id="tl">${steps.map((s) => `<li><span></span><b>${s}</b><small>menunggu</small></li>`).join("")}</ol>
      <div id="done" class="done" hidden>${ic("party", "ic-l")}<div><b>Berhasil! Item sudah masuk.</b>
        <p>Dari bayar sampai terkirim: <b id="dur"></b>.${isCbn() ? ` +${Math.round(o.total / 1000)} Cybro Poin masuk ke dompet rumah.` : ""}</p>
        ${o.prio ? `<p class="v">${ic("medal", "ic-s")}+${o.prio} Poin Prioritas Mabar · tier kamu: <b>${tierOf(S.prio)}</b></p>` : ""}
        ${o.tickets ? `<p class="v">${ic("ticket", "ic-s")}${o.tickets} tiket Mabar VIP siap dipakai</p>` : ""}</div></div>
      <div class="actions"><a class="btn-y" href="#/produk/${o.game}">Beli lagi</a><a class="btn-o" href="#/riwayat">Semua pesanan</a>${o.game === "mlbb" ? `<a class="btn-o" href="#/mabar">Booking Mabar VIP</a>` : ""}</div>
    </div></div>`;
    const lis = $$("#tl li"); let i = 0; const t0 = Date.now();
    (function tick() {
      if (!document.body.contains(lis[0])) return;
      if (i > 0) { lis[i - 1].className = "ok"; lis[i - 1].querySelector("small").textContent = new Date().toLocaleTimeString("id-ID"); }
      if (i < lis.length) { lis[i].className = "run"; lis[i].querySelector("small").textContent = "sedang berjalan…"; i++; setTimeout(tick, 1000); }
      else { $("#done").hidden = false; $("#dur").textContent = Math.round((Date.now() - t0) / 1000 + 38) + " detik"; }
    })();
  }

  /* ---------- Mabar VIP ---------- */
  function streamCard(s) {
    return `<div class="scard ${s.live ? "live" : ""}"><div class="s-art"><span class="av">${esc(s.name.slice(0, 2).toUpperCase())}</span>${s.live ? `<em class="lv">● LIVE ${s.viewers.toLocaleString("id-ID")}</em>` : `<em class="sn">Live ${esc(s.next)}</em>`}</div>
      <div class="s-body"><b>${esc(s.name)}</b><small>${esc(s.hero)} · ★ ${s.rating}</small><div class="s-foot"><span>${rp(s.price)}/match</span><button class="btn-y xs" data-book="${s.id}">Booking</button></div></div></div>`;
  }
  function mabar() {
    const tier = tierOf(S.prio), need = { Reguler: 1, Silver: 3, Gold: 6 }[tier];
    app.innerHTML = `<div class="container sec">
      <div class="mabar-top">
        <div>${heading("MABAR VIP")}<p class="lead">Main bareng streamer favorit lewat kasir resmi Pasar Games. Antrean jelas, main di room tanpa berbagi akun, refund otomatis bila sesi batal.</p></div>
        <div class="panel tier"><small>Tier prioritas kamu</small><h3>${ic("medal", "ic-s")} ${tier}</h3><p>Booking dibuka <b>${tierWindow[tier]}</b>.</p>
          <div class="bar"><span style="width:${Math.min(100, S.prio / 6 * 100)}%"></span></div>
          <p class="tiny">${S.prio} Poin Prioritas (90 hari). ${need ? `Butuh ${Math.max(0, need - S.prio)} lagi untuk naik tier.` : "Tier tertinggi."} ${isCbn() ? "Rumah CBN otomatis minimal Silver." : `<a href="#/masuk">Masuk Akun CBN</a> untuk otomatis Silver.`}</p>
          <a class="btn-y sm" href="#/produk/mlbb">Tambah poin lewat top up</a></div>
      </div>
      <div class="tiers">${[["Reguler", "0 poin", "Saat live dimulai"], ["Silver", "1–2 poin · otomatis rumah CBN", "3 jam sebelum"], ["Gold", "3–5 poin", "6 jam sebelum"], ["Diamond", "≥6 poin", "12 jam sebelum + slot khusus"]].map(([n, p, w]) => `<div class="${n === tier ? "on" : ""}"><b>${n}</b><small>${p}</small><span>${w}</span></div>`).join("")}</div>
      <p class="tiny center">50% slot tiap sesi selalu dibuka untuk umum. Prioritas hanya mengatur urutan booking.</p>
      ${S.tickets.length ? `${heading("TIKET SAYA")}<div class="tickets">${S.tickets.map((t) => `<div class="ticket"><b>${esc(t.streamer)}</b><span>${t.matches} match · antrean #${t.pos}</span><small>${esc(t.when)}</small></div>`).join("")}</div>` : ""}
      ${heading("STREAMER HERO")}<div class="streams">${streamers.map(streamCard).join("")}</div></div>`;
    bindBooking();
  }
  function bindBooking() {
    $$("[data-book]").forEach((btn) => (btn.onclick = () => {
      const s = streamers.find((x) => x.id === btn.dataset.book); let n = 1;
      const child = isCbn() && who().type === "child", late = child && new Date().getHours() >= 21;
      const draw = () => {
        modal(`<h3>Booking Mabar VIP · ${esc(s.name)}</h3><p class="muted">${esc(s.hero)} · ${s.live ? "sedang live" : "live " + esc(s.next)} · sisa ${s.slots} slot</p>
          <div class="qty-row"><span>Jumlah match</span><span class="qty"><button id="bm">−</button><b>${n}</b><button id="bp">+</button></span></div>
          <div class="tot"><span>Total</span><b>${rp(s.price * n)}</b></div>
          ${child ? `<p class="note">${ic("bell", "ic-s")}Booking ini dikabarkan ke orang tua.</p>` : ""}${late ? `<p class="note warn">Profil anak tidak bisa booking di atas pukul 21.00.</p>` : ""}
          <p class="tiny">Bayar via QRIS/e-wallet. Streamer menerima 80%. Tidak perlu login ke akun game kamu.</p>
          <div class="modal-actions"><button class="btn-o" data-close>Batal</button><button class="btn-y" id="confirm" ${late ? "disabled" : ""}>Bayar ${rp(s.price * n)}</button></div>`);
        $("#bm").onclick = () => { n = Math.max(1, n - 1); draw(); };
        $("#bp").onclick = () => { n = Math.min(s.slots, n + 1); draw(); };
        $("#confirm").onclick = () => {
          const pos = Math.max(1, 6 - ["Reguler", "Silver", "Gold", "Diamond"].indexOf(tierOf(S.prio)) * 2);
          S.tickets.unshift({ streamer: s.name, matches: n, pos, when: s.live ? "Sesi sekarang" : "Sesi " + s.next });
          notifyParent(`${who().name} booking ${n} match Mabar VIP dengan ${s.name} (${rp(s.price * n)})`);
          save(); closeModal(); toast(`Tiket terbit. Posisi antrean <b>#${pos}</b>.`); if (location.hash.startsWith("#/mabar")) mabar();
        };
      };
      draw();
    }));
  }

  /* ---------- Akun CBN ---------- */
  function masuk() {
    app.innerHTML = `<div class="container narrow"><div class="panel auth">
      <img class="auth-ic" src="assets/icons/key.png" alt="" />
      <h3>Masuk dengan Akun CBN</h3><p>Satu akun untuk Pasar Games, DramaHits, dan diCBN. Benefit rumah aktif otomatis dari tagihan.</p>
      <div id="authStep"><label><i>Nomor pelanggan CBN atau nomor HP terdaftar</i><input id="acc" inputmode="numeric" placeholder="cth. 1029384756" /></label>
        <button class="btn-y block" id="sendOtp">KIRIM KODE OTP</button><p class="tiny">Bukan pelanggan CBN? Tetap bisa top up tanpa registrasi seperti biasa.</p></div>
    </div></div>`;
    $("#sendOtp").onclick = () => {
      const acc = $("#acc").value.trim(); if (acc.length < 6) return toast("Masukkan nomor pelanggan atau HP yang valid.");
      $("#authStep").innerHTML = `<p>Kode OTP dikirim ke WhatsApp <b>••••${esc(acc.slice(-3))}</b>.</p><p class="demo">Demo: kode OTP <b>123456</b></p>
        <label><i>Kode OTP</i><input id="otp" inputmode="numeric" maxlength="6" placeholder="6 digit" /></label><button class="btn-y block" id="verify">MASUK</button>`;
      $("#verify").onclick = () => {
        if ($("#otp").value.trim() !== "123456") return toast("Kode OTP salah. Untuk demo pakai 123456.");
        S.user = { acc, name: "Budi", plan: "CBN Fiber 100 Mbps" }; S.profile = "owner"; save(); location.hash = "#/akun/aktif";
      };
    };
  }
  function akun(tab) {
    if (!isCbn()) return masuk();
    const p = who(), child = p.type === "child", lvl = S.points >= 20000 ? 4 : S.points >= 10000 ? 3 : S.points >= 5000 ? 2 : 1;
    const tabs = [["benefit", "Benefit"], ["keluarga", "Grup Keluarga"], ["notif", "Notifikasi"], ["poin", "Cybro Poin"]];
    app.innerHTML = `<div class="container sec">
      ${tab === "aktif" ? `<div class="activated">${ic("zap", "ic-l")}<div><b>Benefit rumah aktif!</b><span>Akun CBN dikenali dari tagihan ${esc(S.user.plan)}. DramaHits dan harga member Pasar Games bisa dipakai seluruh rumah.</span></div></div>` : ""}
      <div class="panel acct">${ic("house", "ic-l")}<div><h3>Rumah ${esc(S.user.name)}</h3><p>${esc(S.user.plan)} · ${S.family.length} anggota · profil aktif <b>${esc(p.name)}</b></p></div><span class="tag-g">${ic("check", "ic-s")}Langganan aktif</span></div>
      <nav class="tabs">${tabs.map(([k, l]) => `<a href="#/akun/${k}" class="${k === tab || (tab === "aktif" && k === "benefit") ? "on" : ""}">${l}${k === "notif" && S.notifs.length ? `<i>${S.notifs.length}</i>` : ""}</a>`).join("")}</nav>
      <div id="tab"></div></div>`;
    const T = $("#tab");
    if (tab === "keluarga") {
      T.innerHTML = `<div class="panel"><h4>ANGGOTA RUMAH (${S.family.length}/6)</h4><p>Tiap anggota punya profil dan riwayat sendiri. Pemilik akun mengatur anggota dan persetujuan data.</p>
        <div class="list">${S.family.map((f) => `<div class="row">${ic(f.type === "child" ? "child" : "user")}<span><b>${esc(f.name)}</b><small>${esc(f.role)}</small></span>${f.type === "child" ? `<em class="tag">${ic("bell", "ic-s")}Notif ke orang tua</em>` : f.type === "owner" ? `<em class="tag">${ic("crown", "ic-s")}Pemilik</em>` : `<em class="tag">Anggota</em>`}</div>`).join("")}</div>
        ${child ? "" : `<button class="btn-y" id="invite">${ic("chat", "ic-s")}Undang anggota lewat WhatsApp</button>`}</div>`;
      const inv = $("#invite"); if (inv) inv.onclick = () => {
        modal(`<h3>Undang anggota rumah</h3><label><i>Nama</i><input id="mName" placeholder="cth. Rina" /></label>
          <label><i>Jenis profil</i><select id="mType"><option value="member">Anggota rumah (dewasa)</option><option value="child">Profil anak (13–17 th)</option></select></label>
          <p class="tiny">Link undangan dikirim lewat WhatsApp. Anggota masuk dengan nomor HP + OTP.</p>
          <div class="modal-actions"><button class="btn-o" data-close>Batal</button><button class="btn-y" id="mSend">Kirim undangan</button></div>`);
        $("#mSend").onclick = () => {
          const name = $("#mName").value.trim(); if (!name) return toast("Isi nama anggota."); if (S.family.length >= 6) return toast("Grup Keluarga maksimal 6 orang.");
          const type = $("#mType").value; S.family.push({ id: "m" + Date.now(), name, type, role: type === "child" ? "Profil anak" : "Anggota rumah" });
          save(); closeModal(); akun("keluarga"); toast(`Undangan terkirim ke <b>${esc(name)}</b>.`);
        };
      };
    } else if (tab === "notif") {
      T.innerHTML = `<div class="panel"><h4>${ic("bell", "ic-s")} NOTIFIKASI BELANJA ANAK</h4><p>Anak tetap bebas top up. Setiap transaksi dari profil anak langsung dikabarkan ke sini dan ke aplikasi diCBN.</p>
        ${S.notifs.length ? `<div class="list">${S.notifs.map((n) => `<div class="row">${ic("child")}<span><b>${esc(n.text)}</b><small>${esc(n.at)}</small></span></div>`).join("")}</div>`
          : `<div class="empty">${ic("eyes", "ic-l")}<p>Belum ada transaksi dari profil anak.<br/><small>Coba ganti profil ke <b>Dimas</b> lewat tombol profil di kanan atas, lalu top up.</small></p></div>`}</div>`;
    } else if (tab === "poin") {
      T.innerHTML = `<div class="panel"><div class="poin">${ic("coin", "ic-l")}<div><small>Saldo Cybro Poin Rumah</small><b>${S.points.toLocaleString("id-ID")}</b><span>Level ${lvl} · pengali ${lvl}x</span></div></div>
        <div class="levels">${[1, 2, 3, 4].map((l) => `<div class="${l <= lvl ? "on" : ""}"><b>Level ${l}</b><small>${["1 layanan", "2 layanan", "3 layanan", "Semua layanan + loyal"][l - 1]}</small></div>`).join("")}</div>
        <h4>CARA DAPAT POIN</h4><div class="earn"><span>${ic("receipt", "ic-s")}Bayar tagihan CBN Fiber</span><span>${ic("tv", "ic-s")}Nonton DramaHits</span><span>${ic("star", "ic-s")}Check-in harian</span><span>${ic("game", "ic-s")}Top up Pasar Games</span></div>
        <p class="tiny">Poin dipakai untuk potongan tagihan atau checkout. Ada batas poin harian per akun.</p></div>`;
    } else {
      T.innerHTML = `<div class="benefits">
        <div class="panel ben">${ic("tv", "ic-l")}<b>DramaHits</b><span>Semua episode tanpa koin untuk tiap anggota rumah${child ? " (judul Semua Umur dan 13+)" : ""}.</span><em class="tag-g">Aktif</em></div>
        <div class="panel ben">${ic("game", "ic-l")}<b>Pasar Games</b><span>Harga member di semua game dan garansi pasti masuk.</span><em class="tag-g">Aktif</em></div>
        <div class="panel ben">${ic("medal", "ic-l")}<b>Mabar VIP</b><span>Otomatis tier Silver: booking dibuka 3 jam lebih awal.</span><em class="tag-g">Silver</em></div>
        <div class="panel ben">${ic("coin", "ic-l")}<b>Cybro Poin Rumah</b><span>${S.points.toLocaleString("id-ID")} poin · Level ${lvl}</span><a class="tag-y" href="#/akun/poin">Lihat</a></div></div>`;
    }
  }

  function riwayat() {
    app.innerHTML = `<div class="container sec">${heading("PESANAN SAYA")}${S.orders.length ? `<table class="order-t full"><thead><tr><th>PESANAN</th><th>STATUS</th><th>TOTAL</th><th></th></tr></thead><tbody>${S.orders.map((o) => `
      <tr><td>${esc(o.gname)} – ${esc(o.item)} × ${o.qty}<small>${o.id} · ${new Date(o.at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })} · oleh ${esc(o.by)}</small></td><td><em class="tag-g">Berhasil</em></td><td>${rp(o.total)}</td><td><a class="btn-y xs" href="#/produk/${o.game}">Beli lagi</a></td></tr>`).join("")}</tbody></table>`
      : `<div class="panel empty">${ic("box", "ic-l")}<p>Belum ada pesanan. <a href="#/">Mulai top up</a></p></div>`}</div>`;
  }
  function notFound() { app.innerHTML = `<div class="container narrow"><div class="panel empty">${ic("warn", "ic-l")}<p>Halaman tidak ditemukan. <a href="#/">Kembali ke beranda</a></p></div></div>`; }

  /* ---------- Router ---------- */
  function route() {
    const [, a = "", b = ""] = (location.hash || "#/").split("/");
    window.scrollTo(0, 0);
    const views = { "": home, kategori: () => kategori(b), produk: () => produk(b), game: () => produk(b), status: () => status(b), mabar, masuk, akun: () => akun(b || "benefit"), riwayat, berita, promo, semua: () => kategori("") };
    (views[a] || notFound)();
    renderTop();
    const titles = { "": "Beranda", produk: (games.find((g) => g.id === b) || {}).name, mabar: "Mabar VIP", akun: "Akun CBN", masuk: "Masuk", riwayat: "Pesanan" };
    document.title = `${titles[a] || "Pasar Games"} - Pasar Games`;
  }
  window.addEventListener("hashchange", route);
  route();

  /* ---------- Chatbot ---------- */
  const QA = [
    ["Pesanan belum masuk", "Item dikirim ulang otomatis. Bila tetap gagal dalam 10 menit, dana kembali otomatis. Cek di menu Pesanan."],
    ["Salah isi ID", "Nickname dicek sebelum bayar. Bila ID tidak ditemukan, pembayaran tidak bisa dilanjutkan."],
    ["Harga member CBN", "Masuk dengan Akun CBN (nomor pelanggan + OTP). Harga member aktif untuk seluruh anggota rumah."],
    ["Apa itu Mabar VIP?", "Main bareng streamer lewat kasir resmi Pasar Games. Antrean jelas dan refund otomatis bila sesi batal."],
    ["Bicara dengan agen", "Percakapan diteruskan ke agen beserta riwayatnya. Estimasi balasan di bawah 2 menit."],
  ];
  const body = $("#chatBody");
  const say = (t, me) => { body.insertAdjacentHTML("beforeend", `<div class="msg ${me ? "me" : ""}">${esc(t)}</div>`); body.scrollTop = body.scrollHeight; };
  say("Halo! Ada yang bisa dibantu?");
  $("#chatQuick").innerHTML = QA.map(([q], i) => `<button data-q="${i}">${q}</button>`).join("");
  $$("#chatQuick button").forEach((b) => (b.onclick = () => { const [q, a] = QA[b.dataset.q]; say(q, true); setTimeout(() => say(a), 400); }));
  $("#chatFab").onclick = () => { $("#chat").hidden = !$("#chat").hidden; };
  $("#chatClose").onclick = () => { $("#chat").hidden = true; };
})();
