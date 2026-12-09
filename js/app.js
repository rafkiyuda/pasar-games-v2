/* Pasar Games v2: prototipe SPA tanpa build step (GitHub Pages). */
(() => {
  const { games, bundles, pays, streamers, news, security } = window.PG;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $("#app");
  if (/[?&]ss\b/.test(location.search)) document.body.classList.add("ss");
  const rp = (n) => "Rp" + Math.round(n).toLocaleString("id-ID");
  const ic = (n, cls = "ic") => `<img class="${cls}" src="assets/icons/${n}.png" alt="" loading="lazy" />`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- State (localStorage bila tersedia) ---------- */
  const KEY = "pg-v2-state";
  const fresh = () => ({
    user: null, profile: "owner", points: 12450, prio: 0, orders: [], tickets: [], notifs: [],
    family: [
      { id: "owner", name: "Budi", role: "Pemilik akun", type: "owner" },
      { id: "sari", name: "Sari", role: "Anggota rumah", type: "member" },
      { id: "dimas", name: "Dimas", role: "Profil anak · 15 th", type: "child" },
    ],
    savedIds: {},
  });
  let S;
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { S = fresh(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  const isCbn = () => !!S.user;
  const who = () => S.family.find((f) => f.id === S.profile) || S.family[0];
  const tierOf = (p) => (p >= 6 ? "Diamond" : p >= 3 ? "Gold" : p >= 1 || isCbn() ? "Silver" : "Reguler");
  const tierWindow = { Reguler: "saat live dimulai", Silver: "3 jam sebelum sesi", Gold: "6 jam sebelum sesi", Diamond: "12 jam sebelum sesi" };

  function toast(msg) {
    const t = $("#toast"); t.innerHTML = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }
  function modal(html) { $("#modalCard").innerHTML = html; $("#modal").hidden = false; }
  function closeModal() { $("#modal").hidden = true; }
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal" || e.target.closest("[data-close]")) closeModal(); });

  function notifyParent(text) {
    if (who().type !== "child") return;
    S.notifs.unshift({ text, at: new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }), by: who().name });
  }

  /* ---------- Header ---------- */
  function renderTop() {
    const ta = $("#topActions");
    if (!isCbn()) {
      ta.innerHTML = `<a class="btn btn-cbn" href="#/masuk">${ic("key", "ic-s")}Masuk dengan Akun CBN</a>`;
    } else {
      const p = who();
      ta.innerHTML = `
        <a class="pill-pts" href="#/akun/poin" title="Cybro Poin Rumah">${ic("coin", "ic-s")}${S.points.toLocaleString("id-ID")}</a>
        <button class="profile-btn" id="profileBtn">${ic(p.type === "child" ? "child" : "user", "ic-s")}<span>${esc(p.name)}</span><small>${p.type === "child" ? "Anak" : "CBN"}</small></button>`;
      $("#profileBtn").onclick = () => { modal(`
        <h3>Ganti profil</h3><p class="muted">Satu rumah CBN, tiap anggota punya profil sendiri.</p>
        <div class="list">${S.family.map((f) => `<button class="row-btn ${f.id === S.profile ? "on" : ""}" data-prof="${f.id}">${ic(f.type === "child" ? "child" : "user")}<span><b>${esc(f.name)}</b><small>${esc(f.role)}</small></span></button>`).join("")}</div>
        <div class="modal-actions"><a class="btn btn-ghost" href="#/akun" data-close>Kelola Akun CBN</a><button class="btn btn-ghost" id="logout">Keluar</button></div>`);
      $$("[data-prof]").forEach((b) => (b.onclick = () => { S.profile = b.dataset.prof; save(); closeModal(); route(); toast(`Profil aktif: <b>${esc(who().name)}</b>`); }));
      const lo = $("#logout"); if (lo) lo.onclick = () => { S.user = null; S.profile = "owner"; save(); closeModal(); location.hash = "#/"; route(); };
      };
    }
    const cb = $("#childBanner");
    if (isCbn() && who().type === "child") { cb.hidden = false; cb.innerHTML = `${ic("bell", "ic-s")} Profil anak aktif: setiap top up dan booking Mabar VIP langsung dikabarkan ke orang tua di diCBN.`; }
    else cb.hidden = true;
    const r = location.hash.split("/")[1] || "home";
    $$("#nav a").forEach((a) => a.classList.toggle("on", a.dataset.nav === (r === "" ? "home" : r)));
  }

  /* ---------- Komponen ---------- */
  const tile = (g) => `
    <a class="tile" href="#/game/${g.id}">
      <div class="tile-art" style="background:linear-gradient(135deg,${g.c[0]},${g.c[1]})"><span>${g.short}</span>${g.mabar ? `<em>Mabar VIP</em>` : ""}</div>
      <b>${esc(g.name)}</b><small>${esc(g.pub)}</small>
    </a>`;
  const memberPrice = (p) => (isCbn() ? Math.round(p * 0.95 / 100) * 100 : p);

  /* ---------- Halaman ---------- */
  function home() {
    const pop = games.filter((g) => g.popular && g.cat === "topup");
    app.innerHTML = `
      <section class="hero">
        <div class="hero-main">
          <span class="chip">${ic("house", "ic-s")}Khusus rumah CBN Fiber</span>
          <h1>Top up cepat, aman, dan <span class="hl">lebih murah</span> untuk seluruh rumah</h1>
          <p>Masuk sekali dengan Akun CBN: harga member, nickname dicek sebelum bayar, dan garansi pasti masuk. Tanpa registrasi untuk tamu.</p>
          <div class="hero-cta">
            ${isCbn() ? `<a class="btn btn-primary" href="#/game/mlbb">Top up Mobile Legends</a>` : `<a class="btn btn-primary" href="#/masuk">Masuk dengan Akun CBN</a>`}
            <a class="btn btn-ghost" href="#/mabar">${ic("live", "ic-s")}Lihat Mabar VIP</a>
          </div>
          <div class="trust">
            <span>${ic("shield", "ic-s")}Garansi pasti masuk</span><span>${ic("zap", "ic-s")}Diproses ±1 menit</span><span>${ic("card", "ic-s")}QRIS &amp; e-wallet</span>
          </div>
        </div>
        <div class="hero-side">
          <a class="promo p1" href="#/mabar">${ic("mic", "ic-l")}<div><b>Mabar VIP</b><span>Main bareng streamer favorit, antrean resmi dan pasti.</span></div></a>
          <a class="promo p2" href="#/akun/poin">${ic("coin", "ic-l")}<div><b>Cybro Poin Rumah</b><span>Tontonan DramaHits dan top up jadi potongan.</span></div></a>
          <a class="promo p3" href="#/akun">${ic("tv", "ic-l")}<div><b>DramaHits gratis</b><span>Semua episode tanpa koin untuk rumah CBN.</span></div></a>
        </div>
      </section>

      <div class="search">${ic("search", "ic-s")}<input id="q" placeholder="Cari game atau voucher…" aria-label="Cari game" /></div>

      <section class="sec"><div class="sec-h"><h2>${ic("fire", "ic-s")}Populer</h2><a href="#/semua">Lihat semua</a></div>
        <div class="grid" id="gridPop">${pop.map(tile).join("")}</div></section>

      <section class="sec live-strip">
        <div class="sec-h"><h2>${ic("live", "ic-s")}Sedang live: Mabar VIP</h2><a href="#/mabar">Semua streamer</a></div>
        <div class="hscroll">${streamers.filter((s) => s.live).map(streamCard).join("")}</div>
      </section>

      <section class="sec"><div class="sec-h"><h2>${ic("game", "ic-s")}Top Up Game</h2></div>
        <div class="grid">${games.filter((g) => g.cat === "topup").map(tile).join("")}</div></section>

      <section class="sec"><div class="sec-h"><h2>${ic("ticket", "ic-s")}Voucher</h2></div>
        <div class="grid">${games.filter((g) => g.cat === "voucher").map(tile).join("")}</div></section>

      <section class="sec"><div class="sec-h"><h2>${ic("lock", "ic-s")}Keamanan Digital</h2></div>
        <div class="grid">${security.map((x) => `<div class="tile sec-tile"><div class="tile-art sec-art">${ic("shield", "ic-l")}</div><b>${esc(x.name)}</b><small>${rp(memberPrice(x.price))} / tahun</small></div>`).join("")}</div></section>

      <section class="sec"><div class="sec-h"><h2>${ic("news", "ic-s")}Berita Game</h2></div>
        <div class="news">${news.map((n) => `<article><span class="chip small">${n.tag}</span><b>${esc(n.t)}</b><small>${n.d}</small></article>`).join("")}</div></section>`;
    const q = $("#q");
    q.oninput = () => {
      const v = q.value.toLowerCase().trim();
      $("#gridPop").innerHTML = (v ? games.filter((g) => g.name.toLowerCase().includes(v)) : pop).map(tile).join("") || `<p class="muted">Game tidak ditemukan.</p>`;
    };
  }

  function semua() {
    app.innerHTML = `<h1 class="page-h">Semua Game &amp; Voucher</h1><div class="grid">${games.map(tile).join("")}</div>`;
  }

  /* Checkout satu halaman */
  function game(id) {
    const g = games.find((x) => x.id === id); if (!g) return notFound();
    const bs = bundles(g);
    const st = { bundle: bs[2].id, qty: 1, pay: "qris", usePts: false, nick: null, uid: (S.savedIds[g.id] || {}).uid || "", srv: (S.savedIds[g.id] || {}).srv || "" };
    app.innerHTML = `
      <a class="back" href="#/">← Kembali</a>
      <section class="game-head">
        <div class="tile-art big" style="background:linear-gradient(135deg,${g.c[0]},${g.c[1]})"><span>${g.short}</span></div>
        <div><h1>${esc(g.name)}</h1><p class="muted">${esc(g.pub)} · Proses otomatis ±1 menit · Garansi pasti masuk</p>
          <div class="badges">${isCbn() ? `<span class="chip ok">${ic("check", "ic-s")}Harga member CBN aktif</span>` : `<a class="chip warn" href="#/masuk">${ic("key", "ic-s")}Masuk Akun CBN untuk harga member</a>`}${g.mabar ? `<span class="chip">${ic("medal", "ic-s")}Bundle menambah Poin Prioritas Mabar</span>` : ""}</div></div>
      </section>
      <div class="checkout">
        <div class="co-main">
          <section class="step"><h3><i>1</i>Masukkan ${esc(g.idLabel)}</h3>
            <div class="row2">
              <input id="uid" inputmode="${g.cat === "voucher" ? "email" : "numeric"}" placeholder="${esc(g.idLabel)}" value="${esc(st.uid)}" />
              ${g.server ? `<input id="srv" inputmode="numeric" placeholder="Server" value="${esc(st.srv)}" />` : ""}
              ${g.cat === "topup" ? `<button class="btn btn-ghost" id="cek">Cek ID</button>` : ""}
            </div>
            <div id="nick" class="nick"></div>
          </section>
          <section class="step"><h3><i>2</i>Pilih nominal</h3>
            <div class="bundles">${bs.map((b) => {
              const price = memberPrice(b.price);
              const pct = Math.round((1 - price / b.orig) * 100);
              return `<button class="bundle ${b.id === st.bundle ? "on" : ""}" data-b="${b.id}">
                ${b.label ? `<span class="b-label">${b.label}</span>` : ""}
                <span class="b-qty">${ic("gem", "ic-s")}${b.qty.toLocaleString("id-ID")} ${g.cur}${b.bonus ? ` <em>+${b.bonus}</em>` : ""}</span>
                ${b.name ? `<span class="b-name">${b.name}${b.ticket ? ` · ${b.ticket} tiket Mabar VIP` : ""}</span>` : ""}
                <span class="b-price">${rp(price)} <s>${rp(b.orig)}</s></span>
                <span class="b-meta"><span class="save">Hemat ${pct}%</span>${g.mabar && b.prio ? `<span class="prio">+${b.prio} Poin Prioritas</span>` : ""}</span>
              </button>`;
            }).join("")}</div>
            <div class="qty"><span>Jumlah</span><button id="qm" aria-label="Kurangi">−</button><b id="qv">1</b><button id="qp" aria-label="Tambah">+</button></div>
          </section>
          <section class="step"><h3><i>3</i>Pilih pembayaran</h3>
            <div class="pays">${pays.map((p) => `<button class="pay ${p.id === st.pay ? "on" : ""}" data-p="${p.id}"><b>${p.name}</b><small>${p.note}${p.fee ? ` · biaya ${rp(p.fee)}` : ""}</small></button>`).join("")}</div>
            ${isCbn() ? `<label class="use-pts"><input type="checkbox" id="usePts" /> Pakai Cybro Poin Rumah (saldo ${S.points.toLocaleString("id-ID")}, maks. potongan Rp5.000)</label>` : ""}
          </section>
        </div>
        <aside class="co-sum" id="sum"></aside>
      </div>`;

    const b = () => bs.find((x) => x.id === st.bundle);
    function sum() {
      const p = pays.find((x) => x.id === st.pay), bb = b();
      const sub = memberPrice(bb.price) * st.qty, disc = st.usePts ? Math.min(5000, Math.floor(S.points / 1)) : 0;
      const total = Math.max(0, sub + p.fee - disc);
      st.total = total; st.disc = disc;
      $("#sum").innerHTML = `
        <h3>Ringkasan</h3>
        <div class="sum-row"><span>${bb.qty.toLocaleString("id-ID")} ${g.cur} × ${st.qty}</span><b>${rp(sub)}</b></div>
        ${isCbn() ? `<div class="sum-row ok"><span>Harga member CBN</span><b>sudah termasuk</b></div>` : ""}
        ${p.fee ? `<div class="sum-row"><span>Biaya ${p.name}</span><b>${rp(p.fee)}</b></div>` : ""}
        ${disc ? `<div class="sum-row ok"><span>Cybro Poin</span><b>−${rp(disc)}</b></div>` : ""}
        <div class="sum-total"><span>Total</span><b>${rp(total)}</b></div>
        <div class="sum-row small"><span>Dikirim ke</span><b>${st.nick ? esc(st.nick) : g.cat === "voucher" ? "email penerima" : "ID belum dicek"}</b></div>
        ${g.mabar && bb.prio ? `<div class="sum-row small prio"><span>Poin Prioritas Mabar</span><b>+${bb.prio * st.qty}</b></div>` : ""}
        <button class="btn btn-primary block" id="bayar">Bayar ${rp(total)}</button>
        <p class="muted tiny">${ic("shield", "ic-s")}Gagal masuk? Dikirim ulang otomatis, lalu refund otomatis bila tetap gagal.</p>`;
      $("#bayar").onclick = pay;
    }
    function checkId() {
      const uid = $("#uid").value.trim();
      if (g.cat === "voucher") { st.nick = uid || null; sum(); return; }
      if (!/^\d{5,}$/.test(uid) || (g.server && !$("#srv").value.trim())) { $("#nick").innerHTML = `<span class="bad">ID atau server belum lengkap. Cek lagi di profil game kamu.</span>`; st.nick = null; sum(); return; }
      st.nick = "Player_" + uid.slice(-4); st.uid = uid; st.srv = g.server ? $("#srv").value.trim() : "";
      S.savedIds[g.id] = { uid: st.uid, srv: st.srv }; save();
      $("#nick").innerHTML = `<span class="good">${ic("check", "ic-s")}Nickname ditemukan: <b>${esc(st.nick)}</b>. ID tersimpan untuk pembelian berikutnya.</span>`;
      sum();
    }
    if ($("#cek")) $("#cek").onclick = checkId;
    $("#uid").addEventListener("change", checkId);
    if (st.uid) checkId();
    $$(".bundle").forEach((el) => (el.onclick = () => { st.bundle = el.dataset.b; $$(".bundle").forEach((x) => x.classList.toggle("on", x === el)); sum(); }));
    $$(".pay").forEach((el) => (el.onclick = () => { st.pay = el.dataset.p; $$(".pay").forEach((x) => x.classList.toggle("on", x === el)); sum(); }));
    $("#qm").onclick = () => { st.qty = Math.max(1, st.qty - 1); $("#qv").textContent = st.qty; sum(); };
    $("#qp").onclick = () => { st.qty = Math.min(10, st.qty + 1); $("#qv").textContent = st.qty; sum(); };
    if ($("#usePts")) $("#usePts").onchange = (e) => { st.usePts = e.target.checked; sum(); };
    sum();

    function pay() {
      if (!st.nick) { checkId(); if (!st.nick) { toast("Isi dan cek ID dulu supaya item tidak salah kirim."); return; } }
      const bb = b(), id = "PG" + Date.now().toString().slice(-7);
      const order = { id, game: g.id, gname: g.name, item: `${bb.qty.toLocaleString("id-ID")} ${g.cur}`, qty: st.qty, total: st.total, pay: st.pay, to: st.nick, at: Date.now(), by: who().name, prio: g.mabar ? bb.prio * st.qty : 0, tickets: (bb.ticket || 0) * st.qty };
      S.orders.unshift(order);
      if (st.disc) S.points -= st.disc;
      if (isCbn()) S.points += Math.round(st.total / 1000);
      S.prio += order.prio;
      notifyParent(`${who().name} top up ${order.item} ${g.name} (${rp(order.total)})`);
      save();
      location.hash = `#/status/${id}`;
    }
  }

  function status(id) {
    const o = S.orders.find((x) => x.id === id); if (!o) return notFound();
    const steps = ["Pembayaran diterima", "Pesanan diproses", "Item terkirim ke akun"];
    app.innerHTML = `
      <section class="status card">
        <div class="status-head">${ic("receipt", "ic-l")}<div><h1>Pesanan ${o.id}</h1><p class="muted">${esc(o.item)} × ${o.qty} · ${esc(o.gname)} · ke ${esc(o.to)}</p></div></div>
        <ol class="timeline" id="tl">${steps.map((s) => `<li><span></span><b>${s}</b><small>menunggu</small></li>`).join("")}</ol>
        <div id="done" hidden class="done">
          ${ic("party", "ic-l")}<div><b>Berhasil! Item sudah masuk.</b><span>Waktu dari bayar sampai terkirim: <b id="dur"></b>. ${isCbn() ? `+${Math.round(o.total / 1000)} Cybro Poin masuk ke dompet rumah.` : ""}</span>
          ${o.prio ? `<span class="prio-note">${ic("medal", "ic-s")}+${o.prio} Poin Prioritas Mabar · tier kamu sekarang <b>${tierOf(S.prio)}</b></span>` : ""}
          ${o.tickets ? `<span class="prio-note">${ic("ticket", "ic-s")}${o.tickets} tiket Mabar VIP siap dipakai</span>` : ""}</div>
        </div>
        <div class="status-actions"><a class="btn btn-primary" href="#/game/${o.game}">Beli lagi</a><a class="btn btn-ghost" href="#/riwayat">Semua pesanan</a>${o.game === "mlbb" ? `<a class="btn btn-ghost" href="#/mabar">Booking Mabar VIP</a>` : ""}</div>
      </section>`;
    const lis = $$("#tl li"); let i = 0; const t0 = Date.now();
    (function tick() {
      if (!document.body.contains(lis[0])) return;
      if (i > 0) { lis[i - 1].classList.add("ok"); lis[i - 1].querySelector("small").textContent = new Date().toLocaleTimeString("id-ID"); }
      if (i < lis.length) { lis[i].classList.add("run"); lis[i].querySelector("small").textContent = "sedang berjalan…"; i++; setTimeout(tick, 1100); }
      else { $("#done").hidden = false; $("#dur").textContent = Math.round((Date.now() - t0) / 1000 + 38) + " detik"; }
    })();
  }

  /* Mabar VIP */
  function streamCard(s) {
    return `<div class="stream ${s.live ? "is-live" : ""}">
      <div class="stream-art"><span class="avatar">${esc(s.name.slice(0, 2).toUpperCase())}</span>${s.live ? `<em class="live">LIVE · ${s.viewers.toLocaleString("id-ID")}</em>` : `<em class="soon">Live ${esc(s.next)}</em>`}</div>
      <b>${esc(s.name)}</b><small>${esc(s.hero)} · ★ ${s.rating}</small>
      <div class="stream-foot"><span>${rp(s.price)}/match</span><button class="btn btn-sm btn-primary" data-book="${s.id}">Booking</button></div>
    </div>`;
  }
  function mabar() {
    const tier = tierOf(S.prio);
    const nextNeed = tier === "Reguler" ? 1 : tier === "Silver" ? 3 : tier === "Gold" ? 6 : null;
    app.innerHTML = `
      <section class="mabar-hero">
        <div><span class="chip">${ic("live", "ic-s")}Kasir dan antrean resmi</span>
          <h1>Mabar VIP bareng streamer favorit</h1>
          <p>Bayar di Pasar Games, bukan lewat gift. Antrean jelas, main bareng di room tanpa berbagi akun, refund otomatis bila sesi batal.</p></div>
        <div class="tier card">
          <small>Tier prioritas kamu</small><h2>${ic("medal", "ic-s")}${tier}</h2>
          <p>Booking dibuka <b>${tierWindow[tier]}</b>.</p>
          <div class="bar"><span style="width:${Math.min(100, (S.prio / 6) * 100)}%"></span></div>
          <p class="muted tiny">${S.prio} Poin Prioritas (90 hari). ${nextNeed ? `Butuh ${Math.max(0, nextNeed - S.prio)} poin lagi untuk naik tier.` : "Tier tertinggi."} ${isCbn() ? "Rumah CBN otomatis minimal Silver." : `<a href="#/masuk">Masuk Akun CBN</a> untuk otomatis Silver.`}</p>
          <a class="btn btn-sm btn-ghost" href="#/game/mlbb">Tambah poin lewat bundle</a>
        </div>
      </section>
      <div class="tier-table">
        ${[["Reguler", "0", "Saat live dimulai"], ["Silver", "1–2 (otomatis rumah CBN)", "3 jam sebelum"], ["Gold", "3–5", "6 jam sebelum"], ["Diamond", "≥6", "12 jam sebelum + slot khusus"]].map(([n, p, w]) => `<div class="${n === tier ? "on" : ""}"><b>${n}</b><small>${p} poin</small><span>${w}</span></div>`).join("")}
      </div>
      <p class="muted tiny center">50% slot tiap sesi selalu dibuka untuk umum. Prioritas hanya memengaruhi urutan booking, bukan hasil pertandingan.</p>
      ${S.tickets.length ? `<section class="sec"><div class="sec-h"><h2>${ic("ticket", "ic-s")}Tiket Saya</h2></div><div class="tickets">${S.tickets.map((t) => `<div class="ticket"><b>${esc(t.streamer)}</b><span>${t.matches} match · antrean #${t.pos}</span><small>${esc(t.when)}</small></div>`).join("")}</div></section>` : ""}
      <section class="sec"><div class="sec-h"><h2>${ic("mic", "ic-s")}Skuad Streamer Hero</h2></div><div class="streams">${streamers.map(streamCard).join("")}</div></section>`;
    bindBooking();
  }
  function bindBooking() {
    $$("[data-book]").forEach((btn) => (btn.onclick = () => {
      const s = streamers.find((x) => x.id === btn.dataset.book); let n = 1;
      const child = isCbn() && who().type === "child";
      const late = child && new Date().getHours() >= 21;
      const draw = () => modal(`
        <h3>Booking Mabar VIP · ${esc(s.name)}</h3>
        <p class="muted">${esc(s.hero)} · ${s.live ? "sedang live" : "live " + esc(s.next)} · sisa ${s.slots} slot</p>
        <div class="qty"><span>Jumlah match</span><button id="bm">−</button><b>${n}</b><button id="bp">+</button></div>
        <div class="sum-total"><span>Total</span><b>${rp(s.price * n)}</b></div>
        ${child ? `<p class="note">${ic("bell", "ic-s")}Booking ini akan dikabarkan ke orang tua di diCBN.</p>` : ""}
        ${late ? `<p class="note warn">Profil anak tidak bisa booking di atas pukul 21.00.</p>` : ""}
        <p class="muted tiny">Bayar lewat QRIS atau e-wallet. Streamer mendapat 80%. Tidak ada login ke akun kamu.</p>
        <div class="modal-actions"><button class="btn btn-ghost" data-close>Batal</button><button class="btn btn-primary" id="confirm" ${late ? "disabled" : ""}>Bayar ${rp(s.price * n)}</button></div>`);
      draw();
      const wire = () => {
        $("#bm").onclick = () => { n = Math.max(1, n - 1); draw(); wire(); };
        $("#bp").onclick = () => { n = Math.min(s.slots, n + 1); draw(); wire(); };
        const c = $("#confirm"); if (c) c.onclick = () => {
          const pos = Math.max(1, 6 - ["Reguler", "Silver", "Gold", "Diamond"].indexOf(tierOf(S.prio)) * 2);
          S.tickets.unshift({ streamer: s.name, matches: n, pos, when: s.live ? "Sesi sekarang" : "Sesi " + s.next });
          notifyParent(`${who().name} booking ${n} match Mabar VIP dengan ${s.name} (${rp(s.price * n)})`);
          save(); closeModal(); toast(`Tiket terbit. Posisi antrean kamu <b>#${pos}</b>.`); if (location.hash.startsWith("#/mabar")) mabar();
        };
      };
      wire();
    }));
  }

  /* Akun CBN: masuk dengan nomor pelanggan + OTP */
  function masuk() {
    app.innerHTML = `
      <section class="auth card">
        ${ic("key", "ic-l")}
        <h1>Masuk dengan Akun CBN</h1>
        <p class="muted">Satu akun untuk Pasar Games, DramaHits, dan diCBN. Benefit rumah aktif otomatis dari tagihan.</p>
        <div id="authStep">
          <label>Nomor pelanggan CBN atau nomor HP terdaftar<input id="acc" inputmode="numeric" placeholder="cth. 1029384756" /></label>
          <button class="btn btn-primary block" id="sendOtp">Kirim kode OTP</button>
          <p class="muted tiny">Belum pelanggan? Kamu tetap bisa top up sebagai tamu.</p>
        </div>
      </section>`;
    $("#sendOtp").onclick = () => {
      const acc = $("#acc").value.trim();
      if (acc.length < 6) { toast("Masukkan nomor pelanggan atau HP yang valid."); return; }
      $("#authStep").innerHTML = `
        <p>Kode OTP dikirim ke WhatsApp nomor terdaftar <b>••••${esc(acc.slice(-3))}</b>.</p>
        <p class="demo-otp">Demo: kode OTP <b>123456</b></p>
        <label>Kode OTP<input id="otp" inputmode="numeric" maxlength="6" placeholder="6 digit" /></label>
        <button class="btn btn-primary block" id="verify">Masuk</button>`;
      $("#verify").onclick = () => {
        if ($("#otp").value.trim() !== "123456") { toast("Kode OTP salah. Untuk demo pakai 123456."); return; }
        S.user = { acc, name: "Budi", plan: "CBN Fiber 100 Mbps" }; S.profile = "owner"; save();
        location.hash = "#/akun/aktif";
      };
    };
  }

  function akun(tab = "benefit") {
    if (!isCbn()) return masuk();
    const p = who(), child = p.type === "child";
    const tabs = [["benefit", "Benefit"], ["keluarga", "Grup Keluarga"], ["notif", "Notifikasi"], ["poin", "Cybro Poin"]];
    const level = S.points >= 20000 ? 4 : S.points >= 10000 ? 3 : S.points >= 5000 ? 2 : 1;
    app.innerHTML = `
      ${tab === "aktif" ? `<section class="activated card">${ic("zap", "ic-l")}<div><b>Benefit rumah aktif</b><span>Akun CBN dikenali dari tagihan ${esc(S.user.plan)}. DramaHits dan harga member Pasar Games sudah bisa dipakai seluruh rumah.</span></div></section>` : ""}
      <section class="acct-head card">
        <div>${ic("house", "ic-l")}</div>
        <div><h1>Rumah ${esc(S.user.name)}</h1><p class="muted">${esc(S.user.plan)} · ${S.family.length} anggota · profil aktif: <b>${esc(p.name)}</b></p></div>
        <span class="chip ok">${ic("check", "ic-s")}Langganan aktif</span>
      </section>
      <nav class="tabs">${tabs.map(([k, l]) => `<a href="#/akun/${k}" class="${k === tab || (tab === "aktif" && k === "benefit") ? "on" : ""}">${l}${k === "notif" && S.notifs.length ? `<i>${S.notifs.length}</i>` : ""}</a>`).join("")}</nav>
      <div id="tab"></div>`;
    const T = $("#tab");
    if (tab === "benefit" || tab === "aktif") {
      T.innerHTML = `<div class="benefits">
        <div class="benefit card">${ic("tv", "ic-l")}<b>DramaHits</b><span>Semua episode tanpa koin untuk tiap anggota rumah${child ? " (judul Semua Umur dan 13+)" : ""}.</span><span class="chip ok">Aktif</span></div>
        <div class="benefit card">${ic("game", "ic-l")}<b>Pasar Games</b><span>Harga member di semua game, garansi pasti masuk.</span><span class="chip ok">Aktif</span></div>
        <div class="benefit card">${ic("medal", "ic-l")}<b>Mabar VIP</b><span>Otomatis tier Silver: booking dibuka 3 jam lebih awal.</span><span class="chip ok">Silver</span></div>
        <div class="benefit card">${ic("coin", "ic-l")}<b>Cybro Poin Rumah</b><span>${S.points.toLocaleString("id-ID")} poin · Level ${level}</span><a class="chip" href="#/akun/poin">Lihat</a></div>
      </div>`;
    } else if (tab === "keluarga") {
      T.innerHTML = `<div class="card">
        <h3>Anggota rumah (${S.family.length}/6)</h3><p class="muted">Tiap anggota punya akun dan riwayat sendiri. Pemilik akun mengatur anggota dan persetujuan data.</p>
        <div class="list">${S.family.map((f) => `<div class="member">${ic(f.type === "child" ? "child" : "user")}<span><b>${esc(f.name)}</b><small>${esc(f.role)}</small></span>${f.type === "child" ? `<span class="chip">${ic("bell", "ic-s")}Notifikasi ke orang tua</span>` : f.type === "owner" ? `<span class="chip">${ic("crown", "ic-s")}Pemilik</span>` : `<span class="chip">Anggota</span>`}</div>`).join("")}</div>
        ${child ? "" : `<button class="btn btn-primary" id="invite">${ic("chat", "ic-s")}Undang anggota lewat WhatsApp</button>`}
      </div>`;
      const inv = $("#invite"); if (inv) inv.onclick = () => { modal(`
        <h3>Undang anggota rumah</h3>
        <label>Nama<input id="mName" placeholder="cth. Rina" /></label>
        <label>Jenis profil<select id="mType"><option value="member">Anggota rumah (dewasa)</option><option value="child">Profil anak (13–17 th)</option></select></label>
        <p class="muted tiny">Link undangan dikirim lewat WhatsApp. Anggota masuk dengan nomor HP + OTP.</p>
        <div class="modal-actions"><button class="btn btn-ghost" data-close>Batal</button><button class="btn btn-primary" id="mSend">Kirim undangan</button></div>`);
        $("#mSend").onclick = () => {
          const name = $("#mName").value.trim(); if (!name) return toast("Isi nama anggota.");
          if (S.family.length >= 6) return toast("Grup Keluarga maksimal 6 orang.");
          const type = $("#mType").value;
          S.family.push({ id: "m" + Date.now(), name, type, role: type === "child" ? "Profil anak" : "Anggota rumah" });
          save(); closeModal(); akun("keluarga"); toast(`Undangan terkirim ke <b>${esc(name)}</b>.`);
        }; };
    } else if (tab === "notif") {
      T.innerHTML = `<div class="card">
        <h3>${ic("bell", "ic-s")}Notifikasi belanja anak</h3>
        <p class="muted">Anak tetap bebas top up. Setiap transaksi dari profil anak langsung dikabarkan ke sini dan ke aplikasi diCBN.</p>
        ${S.notifs.length ? `<div class="list">${S.notifs.map((n) => `<div class="notif">${ic("child")}<span><b>${esc(n.text)}</b><small>${esc(n.at)}</small></span></div>`).join("")}</div>`
          : `<div class="empty">${ic("eyes", "ic-l")}<p>Belum ada transaksi dari profil anak.<br/><small>Coba: ganti profil ke <b>Dimas</b> lewat tombol profil di kanan atas, lalu top up.</small></p></div>`}
      </div>`;
    } else if (tab === "poin") {
      T.innerHTML = `<div class="poin card">
        <div class="poin-big">${ic("coin", "ic-l")}<div><small>Saldo Cybro Poin Rumah</small><b>${S.points.toLocaleString("id-ID")}</b><span>Level ${level} · pengali ${level}x</span></div></div>
        <div class="levels">${[1, 2, 3, 4].map((l) => `<div class="${l <= level ? "on" : ""}"><b>Level ${l}</b><small>${["1 layanan", "2 layanan", "3 layanan", "Semua layanan + loyal"][l - 1]}</small></div>`).join("")}</div>
        <h3>Cara dapat poin</h3>
        <div class="earn"><span>${ic("receipt", "ic-s")}Bayar tagihan CBN Fiber</span><span>${ic("tv", "ic-s")}Nonton DramaHits</span><span>${ic("star", "ic-s")}Check-in harian</span><span>${ic("game", "ic-s")}Top up Pasar Games</span></div>
        <p class="muted tiny">Poin dipakai untuk potongan tagihan atau checkout. Ada batas poin harian per akun agar tidak disalahgunakan.</p>
      </div>`;
    }
  }

  function riwayat() {
    app.innerHTML = `<h1 class="page-h">Pesanan</h1>${S.orders.length ? `<div class="orders">${S.orders.map((o) => `
      <div class="order card"><div><b>${esc(o.item)} × ${o.qty}</b><small>${esc(o.gname)} · ${new Date(o.at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })} · oleh ${esc(o.by)}</small></div>
      <span class="chip ok">${ic("check", "ic-s")}Berhasil</span><b>${rp(o.total)}</b><a class="btn btn-sm btn-primary" href="#/game/${o.game}">Beli lagi</a></div>`).join("")}</div>`
      : `<div class="empty card">${ic("box", "ic-l")}<p>Belum ada pesanan. <a href="#/">Mulai top up</a></p></div>`}`;
  }

  function notFound() { app.innerHTML = `<div class="empty card">${ic("warn", "ic-l")}<p>Halaman tidak ditemukan. <a href="#/">Kembali ke beranda</a></p></div>`; }

  /* ---------- Router ---------- */
  function route() {
    const [, a = "", b = ""] = (location.hash || "#/").split("/");
    renderTop();
    window.scrollTo(0, 0);
    if (!a) home();
    else if (a === "semua") semua();
    else if (a === "game") game(b);
    else if (a === "status") status(b);
    else if (a === "mabar") mabar();
    else if (a === "masuk") masuk();
    else if (a === "akun") akun(b || "benefit");
    else if (a === "riwayat") riwayat();
    else notFound();
    bindBooking();
    renderTop();
  }
  window.addEventListener("hashchange", route);
  route();

  /* ---------- Chatbot sederhana ---------- */
  const QA = [
    ["Pesanan belum masuk", "Item dikirim ulang otomatis. Bila tetap gagal dalam 10 menit, dana kembali otomatis. Cek statusnya di menu Pesanan."],
    ["Salah isi ID", "Kami cek nickname sebelum bayar. Bila ID tidak ditemukan, pembayaran tidak bisa dilanjutkan, jadi item tidak salah kirim."],
    ["Cara dapat harga member", "Masuk dengan Akun CBN (nomor pelanggan + OTP). Harga member aktif untuk seluruh anggota rumah."],
    ["Apa itu Mabar VIP?", "Main bareng streamer lewat kasir resmi Pasar Games. Antrean jelas dan refund otomatis bila sesi batal."],
    ["Bicara dengan agen", "Baik, percakapan ini diteruskan ke agen beserta riwayatnya. Estimasi balasan di bawah 2 menit."],
  ];
  const body = $("#chatBody");
  const say = (t, me) => { body.insertAdjacentHTML("beforeend", `<div class="msg ${me ? "me" : ""}">${esc(t)}</div>`); body.scrollTop = body.scrollHeight; };
  say("Halo! Ada yang bisa dibantu? Pilih topik di bawah.");
  $("#chatQuick").innerHTML = QA.map(([q], i) => `<button data-q="${i}">${q}</button>`).join("");
  $$("#chatQuick button").forEach((b) => (b.onclick = () => { const [q, a] = QA[b.dataset.q]; say(q, true); setTimeout(() => say(a), 450); }));
  $("#chatFab").onclick = () => { $("#chat").hidden = !$("#chat").hidden; };
  $("#chatClose").onclick = () => { $("#chat").hidden = true; };
})();
