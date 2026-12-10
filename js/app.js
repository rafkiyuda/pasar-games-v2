/* PasarGames v2: prototipe mengikuti Figma tim + Akun CBN, Grup Keluarga, Mabar VIP, Cybro Poin. */
(() => {
  const D = window.PG, IC = window.ICONS;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $("#app");
  if (/[?&]ss\b/.test(location.search)) document.body.classList.add("ss");
  const ic = (n, c = "") => `<svg class="i ${c}" viewBox="0 0 24 24">${IC[n] || ""}</svg>`;
  const rp = (n) => "Rp" + Math.round(n).toLocaleString("id-ID");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const game = (id) => D.games.find((g) => g.id === id);
  const gimg = (g, cls = "gimg") => `<div class="${cls}" style="--g:${g.g}">${ic("gamepad")}${g.img ? `<img src="${g.img}" alt="" loading="lazy" onerror="this.remove()" />` : ""}</div>`;
  const now = () => new Date();
  const hm = (d) => new Date(d).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }).replace(".", ":");
  const dt = (d) => new Date(d).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }).replace(/\./g, "") + ", " + hm(d);

  /* ---------- State ---------- */
  const KEY = "pg-v2-figma";
  const seedOrders = () => {
    const t = (s) => new Date(s).getTime();
    return [
      { id: "PG-20261208-0001", game: "mlbb", item: "170 Diamond", qty: 1, total: 42900, uid: "39149698", srv: "2034", nick: "lyghtqtt", method: "QRIS", status: "ok", at: t("2026-12-08T21:05:00"), t1: t("2026-12-08T21:06:00"), t2: t("2026-12-08T21:07:00"), by: "Budi" },
      { id: "PG-20261205-0007", game: "mlbb", item: "Weekly Diamond Pass", qty: 1, total: 31499, uid: "39149698", srv: "2034", nick: "lyghtqtt", method: "GoPay", status: "ok", at: t("2026-12-05T19:12:00"), by: "Budi" },
      { id: "PG-20261201-0003", game: "mlbb", item: "59 Diamond", qty: 1, total: 15900, uid: "39149698", srv: "2034", nick: "lyghtqtt", method: "QRIS", status: "pr", at: t("2026-12-01T20:40:00"), by: "Budi" },
      { id: "PG-20261127-0012", game: "mlbb", item: "257 Diamond", qty: 1, total: 63800, uid: "39149698", srv: "2034", nick: "lyghtqtt", method: "DANA", status: "ref", at: t("2026-11-27T18:03:00"), by: "Budi" },
    ];
  };
  const fresh = () => ({
    user: null, profile: "owner", points: 1250, prio: 0, orders: seedOrders(), notifs: [], tickets: [], seq: 2,
    ids: { mlbb: [{ uid: "39149698", srv: "2034", nick: "lyghtqtt" }] },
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
  const isChild = () => isCbn() && who().type === "child";
  const member = (p) => (isCbn() ? Math.round(p * 0.95 / 100) * 100 : p);
  const tierOf = (p) => (p >= 6 ? "Diamond" : p >= 3 ? "Gold" : p >= 1 || isCbn() ? "Silver" : "Reguler");

  /* ---------- UI helpers ---------- */
  function toast(msg, type = "ok") {
    const el = document.createElement("div");
    el.className = "toast " + (type === "ok" ? "" : type);
    el.innerHTML = `${ic(type === "bad" ? "alert" : type === "info" ? "bell" : "bell")}<span>${msg}</span><button aria-label="Tutup">${ic("x", "s")}</button>`;
    $("#toasts").appendChild(el);
    el.querySelector("button").onclick = () => el.remove();
    setTimeout(() => el.remove(), 4200);
  }
  function modal(html, white) { const c = $("#modalCard"); c.className = "modal-card" + (white ? " white" : ""); c.innerHTML = html; $("#modal").hidden = false; }
  const closeModal = () => { $("#modal").hidden = true; };
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal" || e.target.closest("[data-close]")) closeModal(); });
  function notifyParent(text) { if (isChild()) S.notifs.unshift({ text, at: Date.now(), by: who().name }); }
  const newId = () => { const d = now(); const s = d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"); S.seq = (S.seq || 1) + 1; return `PG-${s}-${String(S.seq).padStart(4, "0")}`; };

  /* ---------- Header ---------- */
  $("#trust").innerHTML = `${ic("shield")}<span>Situs resmi PasarGames: pasargames.id. Kami tidak pernah meminta password atau kode OTP.</span>`;
  $("#burger").innerHTML = ic("menu", "l");
  $("#burger").onclick = () => $("#nav").classList.toggle("open");
  $("#nav").onclick = () => $("#nav").classList.remove("open");
  function renderHeader() {
    const h = $("#hdrAct");
    if (!isCbn()) h.innerHTML = `<a class="tl" href="#/cek">${ic("receipt")}<span>Cek Transaksi</span></a><a class="btn-masuk" href="#/masuk">Masuk</a>`;
    else {
      const p = who();
      h.innerHTML = `<a class="tl" href="#/cek">${ic("receipt")}<span>Cek Transaksi</span></a><a class="tl" href="#/riwayat">${ic("clock")}<span>Riwayat</span></a>
        <a class="poin" href="#/akun/poin">${ic("sparkle", "s")}${S.points.toLocaleString("id-ID")} Cybro Poin</a>
        <button class="ava ${p.type === "child" ? "child" : ""}" id="avaBtn" aria-label="Akun">${esc(p.name[0])}</button>`;
      $("#avaBtn").onclick = (e) => {
        e.stopPropagation();
        const old = $(".menu"); if (old) return old.remove();
        const m = document.createElement("div"); m.className = "menu";
        m.innerHTML = `<div class="who"><b>${esc(p.name)}</b><small>Rumah ${esc(S.user.name)} · ${p.type === "child" ? "Profil anak" : "Akun CBN"}</small></div>
          <a href="#/akun">${ic("home")}Benefit rumah</a><a href="#/akun/keluarga">${ic("users")}Grup Keluarga</a>
          <a href="#/akun/notif">${ic("bell")}Notifikasi orang tua${S.notifs.length ? ` <span class="badge y">${S.notifs.length}</span>` : ""}</a>
          <a href="#/akun/poin">${ic("sparkle")}Cybro Poin</a><a href="#/mabar">${ic("mic")}Mabar VIP</a>
          <button id="swProf">${ic("refresh")}Ganti profil</button><button id="logout">${ic("logout")}Keluar</button>`;
        $("#avaBtn").appendChild(m);
        m.onclick = (ev) => ev.stopPropagation();
        $$("a", m).forEach((a) => (a.onclick = () => m.remove()));
        $("#swProf").onclick = () => { m.remove(); profileModal(); };
        $("#logout").onclick = () => { S.user = null; S.profile = "owner"; save(); location.hash = "#/"; route(); };
      };
    }
    document.addEventListener("click", () => { const m = $(".menu"); if (m) m.remove(); }, { once: true });
    const cb = $("#childBar");
    cb.hidden = !isChild();
    cb.innerHTML = `${ic("bell", "s")} Profil anak (${esc(who().name)}) aktif: setiap top up dan booking dikabarkan ke orang tua.`;
    const k = location.hash.split("/")[1] || "";
    $$("#nav a").forEach((a) => a.classList.toggle("on", a.dataset.k === k && ["", "voucher", "security", "promo", "berita"].includes(k)));
  }
  function profileModal() {
    modal(`<div class="m-h"><h3>Ganti profil</h3><button data-close>${ic("x")}</button></div>
      <p class="mu" style="font-size:14px;margin-bottom:12px">Satu rumah CBN, tiap anggota punya profil sendiri.</p>
      <div class="list">${S.family.map((f) => `<button class="mrow" data-p="${f.id}" style="${f.id === S.profile ? "border-color:var(--y)" : ""}"><i class="ava ${f.type === "child" ? "child" : ""}">${esc(f.name[0])}</i><span><b>${esc(f.name)}</b><small>${esc(f.role)}</small></span>${f.id === S.profile ? ic("check-circle", "y") : ""}</button>`).join("")}</div>`);
    $$("[data-p]").forEach((b) => (b.onclick = () => { S.profile = b.dataset.p; save(); closeModal(); route(); toast(`Profil aktif: <b>${esc(who().name)}</b>`, "info"); }));
  }

  /* ---------- Beranda ---------- */
  function home(tab = "topup") {
    app.innerHTML = `<div class="wrap">
      <section class="hero"><div>
        <h1>Top up game lebih cepat, harga jelas sejak awal</h1>
        <p>Nickname dicek otomatis, bayar dalam satu halaman, item masuk dalam hitungan detik.</p>
        <label class="search">${ic("search")}<input id="q" placeholder="Cari game atau voucher" /></label></div>
        <div class="hero-chips"><span>${ic("zap")}Proses Cepat</span><span>${ic("headphones")}Bantuan 24 Jam</span><span>${ic("shield")}Pembayaran Aman</span></div>
      </section>
      <div class="tabs">${[["topup", "Top Up"], ["voucher", "Voucher"], ["promo", "Promo"]].map(([k, l]) => `<button class="chip ${k === tab ? "on" : ""}" data-t="${k}">${l}</button>`).join("")}</div>
      <div id="tabBody"></div>
      ${isCbn() ? "" : `<section class="cbn-band">${ic("home", "xl y")}<div><h3>Pelanggan CBN Fiber? Masuk dengan Akun CBN</h3><p>Satu akun untuk seluruh rumah, aktif otomatis dari tagihan.</p>
        <ul><li>${ic("tag", "s")}Harga khusus pelanggan</li><li>${ic("tv", "s")}DramaHits tanpa koin</li><li>${ic("sparkle", "s")}Cybro Poin dari setiap pembelian</li><li>${ic("users", "s")}Grup Keluarga</li></ul></div>
        <a class="btn btn-y" href="#/masuk">Masuk Akun CBN</a></section>`}
      <section style="margin-top:56px"><div class="sec-h"><h2>Mabar VIP</h2><a href="#/mabar">Lihat semua</a></div><div class="streams">${D.streamers.map(streamCard).join("")}</div></section>
    </div>`;
    const body = $("#tabBody");
    const draw = (t, q = "") => {
      if (t === "topup") {
        const list = D.games.filter((g) => g.name.toLowerCase().includes(q));
        body.innerHTML = `<div class="sec-h"><h2>${q ? "Hasil pencarian" : "Game Populer"}</h2><a href="#/">Lihat semua</a></div>
          <div class="ggrid">${list.map((g) => `<a class="gcard" href="#/produk/${g.id}">${gimg(g)}<b>${esc(g.name)}</b><small>${esc(g.pub)}</small></a>`).join("") || `<p class="mu">Game tidak ditemukan.</p>`}</div>`;
      } else body.innerHTML = cards(t === "voucher" ? D.vouchers : D.promos, t === "voucher" ? "ticket" : "tag");
    };
    draw(tab);
    $$("[data-t]").forEach((b) => (b.onclick = () => { $$("[data-t]").forEach((x) => x.classList.toggle("on", x === b)); draw(b.dataset.t); }));
    $("#q").oninput = (e) => { $$("[data-t]").forEach((x) => x.classList.toggle("on", x.dataset.t === "topup")); draw("topup", e.target.value.toLowerCase().trim()); };
    bindBooking();
  }
  const cards = (list, icon) => `<div class="cards3">${list.map((x) => `<a class="icard" href="${x.href || "javascript:void 0"}"><span class="ico">${ic(icon)}</span><b>${esc(x.t)}</b><p>${esc(x.d)}</p>${x.tag ? `<span class="pill mu">${esc(x.tag)}</span>` : ""}</a>`).join("")}</div>`;
  function simple(title, sub, list, icon) {
    app.innerHTML = `<div class="wrap"><h1 class="ttl">${title}</h1><p class="sub">${sub}</p>${cards(list, icon)}</div>`;
  }

  /* ---------- Halaman produk ---------- */
  function produk(id) {
    const g = game(id); if (!g) return notFound();
    const pk = D.packages(g);
    const saved = (S.ids[g.id] || [])[0];
    const pre = sessionStorage.getItem("pg-prefill");
    const pf = pre ? JSON.parse(pre) : null; sessionStorage.removeItem("pg-prefill");
    const st = { uid: pf ? pf.uid : "", srv: pf ? pf.srv : "", nick: null, check: "idle", pkg: pf ? pf.pkg : null, qty: 1, pay: pf ? pf.pay : null, sub: null, promo: 0, view: "after" };
    app.innerHTML = `<div class="wrap">
      <div class="p-head">${gimg(g, "gimg p-img")}<div>
        <div class="crumb" style="margin:0 0 6px">Top Up <span>/</span> <b>${esc(g.name)}</b></div>
        <h1>${esc(g.name)}</h1><p>Top up ${esc(g.name)} sekarang semakin mudah!</p>
        <div class="p-chips"><span>${ic("zap", "s")}Proses Cepat</span><span>${ic("clock", "s")}Bantuan 24 Jam</span><span>${ic("shield", "s")}Pembayaran Aman</span></div></div>
        <div class="toggle"><button data-v="before">Sebelum</button><button data-v="after" class="on">Sesudah</button></div></div>
      <div id="pbody"></div></div>`;
    $$(".toggle button").forEach((b) => (b.onclick = () => { st.view = b.dataset.v; $$(".toggle button").forEach((x) => x.classList.toggle("on", x === b)); draw(); }));

    function draw() {
      if (st.view === "before") {
        $("#pbody").innerHTML = `<div class="before"><p>Tampilan pasargames.id saat ini, dengan catatan masalah yang kami perbaiki.</p><img src="assets/sebelum.jpg" alt="Halaman Mobile Legends di pasargames.id saat ini" /></div>`;
        return;
      }
      $("#pbody").innerHTML = `
        <div class="prog" id="prog"></div>
        <div class="co"><div class="co-l">
          <section class="card"><div class="step-h"><i id="s1">1</i><h3>MASUKKAN DATA AKUN</h3></div>
            <div class="${g.server ? "row2" : ""}">
              <div class="fld"><label>ID</label><div class="inp" id="iu"><input id="uid" inputmode="numeric" placeholder="Masukkan ID" value="${esc(st.uid)}" /></div><div class="errtxt" id="eu"></div></div>
              ${g.server ? `<div class="fld"><label>Server</label><div class="inp" id="is"><input id="srv" inputmode="numeric" placeholder="Masukkan Server" value="${esc(st.srv)}" /></div><div class="errtxt" id="es"></div></div>` : ""}
            </div>
            <div id="nbar"></div>
            <div class="saved-row">${saved ? `<button class="saved" id="useSaved">${ic("bookmark", "s")}ID tersimpan: ${esc(saved.uid)}${saved.srv ? ` (${esc(saved.srv)})` : ""}</button>` : "<span></span>"}<a class="link" href="javascript:void 0" id="howId">Cara menemukan ID game</a></div>
          </section>
          <section class="card"><div class="step-h"><i id="s2">2</i><h3>PILIH PAKET</h3></div>
            <div class="grp">${ic("flame")}Terlaris</div>
            <div class="pkgs">${pk.filter((p) => p.top).map(pkgCard).join("")}</div>
            <div class="grp">${ic("gem")}Semua ${esc(g.cur)}</div>
            <div class="pkgs">${pk.filter((p) => !p.top).map(pkgCard).join("")}</div>
            <div class="qty-row"><span>Jumlah</span><div class="stepper"><button id="qm">${ic("minus")}</button><b id="qv">1</b><button id="qp">${ic("plus")}</button></div></div>
          </section>
          <section class="card"><div class="step-h"><i id="s3">3</i><h3>PILIH PEMBAYARAN</h3></div>
            <div class="pays">
              ${payRow("QRIS", "qr", `<span class="badge y">Terhemat</span>`)}
              ${payRow("E-Wallet", "wallet", `<span class="ewl">${D.ewallets.map((w) => `<i>${w}</i>`).join("")}</span>`, D.ewallets)}
              ${payRow("Virtual Account", "bank", "", D.banks, true)}
              ${payRow("Minimarket", "store", "", D.marts, true)}
            </div>
          </section>
        </div><aside class="co-r"><div class="card sum" id="sum"></div></aside></div>`;
      $$(".pkg").forEach((b) => (b.onclick = () => { st.pkg = b.dataset.id; refresh(); }));
      $$(".pay-h").forEach((b) => (b.onclick = () => { if (st.pay !== b.dataset.m) { st.pay = b.dataset.m; st.sub = b.dataset.m === "E-Wallet" ? "GoPay" : b.dataset.m === "Virtual Account" ? "BCA" : b.dataset.m === "Minimarket" ? "Alfamart" : null; } refresh(); }));
      $("#qm").onclick = () => { st.qty = Math.max(1, st.qty - 1); refresh(); };
      $("#qp").onclick = () => { st.qty = Math.min(10, st.qty + 1); refresh(); };
      $("#howId").onclick = howIdModal;
      if ($("#useSaved")) $("#useSaved").onclick = () => { st.uid = saved.uid; st.srv = saved.srv || ""; $("#uid").value = st.uid; if ($("#srv")) $("#srv").value = st.srv; check(); };
      let tmr;
      const onIn = () => { st.uid = $("#uid").value.trim(); st.srv = $("#srv") ? $("#srv").value.trim() : ""; clearTimeout(tmr); st.nick = null; st.check = "idle"; refresh(); if (st.uid && (!g.server || st.srv)) tmr = setTimeout(check, 700); };
      $("#uid").oninput = onIn; if ($("#srv")) $("#srv").oninput = onIn;
      if (st.uid && (!g.server || st.srv)) check(true); else refresh();
    }
    function pkgCard(p) {
      return `<button class="pkg" data-id="${p.id}"><div class="pkg-t"><span>${esc(p.name)}</span><span class="tags">${p.tag ? `<span class="badge ${p.tag === "Terlaris" ? "y" : "g"}">${p.tag}</span>` : ""}<span class="ckw"></span></span></div>
        <div class="pkg-b"><b>${ic("gem")}${rp(member(p.price))}</b><span class="badge w">${ic("zap", "s")}INSTAN</span></div></button>`;
    }
    function payRow(name, icon, extra, subs, collapse) {
      return `<div class="pay" data-pm="${name}"><button class="pay-h" data-m="${name}">${ic(icon, "l")}<span>${name}</span>${extra}<span class="mark">${collapse ? ic("chev-down") : ""}</span></button>
        ${subs ? `<div class="pay-sub" hidden>${subs.map((s) => `<button data-s="${s}">${s}</button>`).join("")}</div>` : ""}</div>`;
    }
    function check(instant) {
      st.check = "chk"; refresh();
      setTimeout(() => {
        const okId = /^\d{6,10}$/.test(st.uid), okSrv = !g.server || /^\d{3,5}$/.test(st.srv);
        if (okId && okSrv) {
          st.check = "ok"; st.nick = st.uid === "39149698" ? "lyghtqtt" : "Player" + st.uid.slice(-4);
          const list = S.ids[g.id] = S.ids[g.id] || [];
          if (!list.find((x) => x.uid === st.uid)) list.unshift({ uid: st.uid, srv: st.srv, nick: st.nick }); save();
        } else { st.check = "bad"; st.badU = !okId; st.badS = !okSrv; st.nick = null; }
        refresh();
      }, instant ? 300 : 1200);
    }
    function refresh() {
      // langkah aktif
      const s1 = st.check === "ok", s2 = s1 && !!st.pkg, s3 = s2 && !!st.pay;
      const cur = !s1 ? 1 : !s2 ? 2 : 3;
      $("#prog").innerHTML = [1, 2, 3].map((n) => {
        const done = (n === 1 && s1) || (n === 2 && s2) || (n === 3 && s3);
        const lab = ["Data Akun", "Pilih Paket", "Bayar"][n - 1];
        return `<div class="pstep ${done ? "done" : n === cur ? "on" : ""}"><i>${done ? ic("check", "s") : n}</i>${n} ${lab}</div>${n < 3 ? `<div class="pline ${(n === 1 ? s1 : s2) ? "on" : ""}"></div>` : ""}`;
      }).join("");
      const badge = (el, n, done, on) => { el.className = done ? "done" : on ? "on" : ""; el.innerHTML = done ? ic("check", "s") : n; };
      badge($("#s1"), 1, s1, cur === 1); badge($("#s2"), 2, s2, cur === 2); badge($("#s3"), 3, s3, cur === 3);
      // nickname bar
      const nb = $("#nbar");
      $("#iu").className = "inp" + (st.check === "bad" && st.badU ? " err" : ""); $("#eu").textContent = st.check === "bad" && st.badU ? "ID tidak ditemukan" : "";
      if ($("#is")) { $("#is").className = "inp" + (st.check === "bad" && st.badS ? " err" : ""); $("#es").textContent = st.check === "bad" && st.badS ? "Periksa Server" : ""; }
      nb.innerHTML = st.check === "chk" ? `<div class="nbar chk">${ic("refresh", "spin")}Mengecek nickname...<span class="bar"><span></span></span></div>`
        : st.check === "ok" ? `<div class="nbar ok">${ic("check-circle", "ok")}<span><span class="ok">Nickname: ${esc(st.nick)}</span>, dari Indonesia</span></div>`
        : st.check === "bad" ? `<div class="nbar bad">${ic("x-circle")}ID atau Server tidak ditemukan. Periksa lagi ID game kamu.</div>` : "";
      // paket
      $$(".pkg").forEach((b) => { const on = b.dataset.id === st.pkg; b.classList.toggle("on", on); $(".ckw", b).innerHTML = on ? `<span class="ck">${ic("check", "s")}</span>` : ""; });
      $("#qv").textContent = st.qty; $("#qm").disabled = st.qty <= 1;
      // pembayaran
      $$(".pay").forEach((p) => {
        const on = p.dataset.pm === st.pay; p.classList.toggle("on", on);
        const mark = $(".mark", p); const col = p.dataset.pm === "Virtual Account" || p.dataset.pm === "Minimarket";
        mark.innerHTML = on ? ic("check", "s") : col ? ic("chev-down") : "";
        if (col) mark.style.border = "0";
        const sub = $(".pay-sub", p);
        if (sub) { sub.hidden = !on; $$("button", sub).forEach((b) => { b.classList.toggle("on", b.dataset.s === st.sub); b.onclick = () => { st.sub = b.dataset.s; refresh(); }; }); }
      });
      // ringkasan
      const p = pk.find((x) => x.id === st.pkg);
      const head = `<h3>Ringkasan Pesanan</h3><div class="sum-g">${gimg(g)}<span>${esc(g.name)}</span></div>`;
      if (!p) {
        $("#sum").innerHTML = head + `<div class="sum-empty">${ic("gem")}<b>Belum ada paket dipilih</b>Pilih paket untuk melihat total harga.</div>${promoBox()}
          <div class="sum-t"><span>Total</span><i class="dash"></i></div><button class="btn btn-g block lg" disabled>Pilih paket dulu</button>
          <div class="note">${ic("info", "s")}Pesanan diproses otomatis setelah pembayaran</div>`;
      } else {
        const sub = p.price * st.qty, mem = isCbn() ? sub - member(p.price) * st.qty : 0, fee = st.pay === "Virtual Account" ? 2500 : 0;
        st.total = Math.max(0, sub - mem + fee - st.promo);
        const ready = s1 && !!st.pay;
        const mtxt = !st.pay ? "Belum dipilih" : st.sub || st.pay;
        $("#sum").innerHTML = head + `<div class="sum-rows"><div class="sum-r"><span>${esc(p.name)} x${st.qty}</span><b>${rp(sub)}</b></div>
          ${mem ? `<div class="sum-r ok"><span>Harga pelanggan CBN</span><b>−${rp(mem)}</b></div>` : ""}
          <div class="sum-r"><span>Biaya layanan</span><b class="mu" style="font-weight:400">${rp(fee)}</b></div>
          ${st.promo ? `<div class="sum-r ok"><span>Kode promo</span><b>−${rp(st.promo)}</b></div>` : ""}
          <div class="sum-r"><span>Metode</span><b style="font-weight:400">${esc(mtxt)}</b></div></div>${promoBox()}
          <div class="sum-t"><span>Total</span><b>${rp(st.total)}</b></div>
          <button class="btn ${ready ? "btn-y" : "btn-g"} block lg" id="pay" ${ready ? "" : "disabled"}>Bayar ${rp(st.total)}</button>
          <div class="note">${ic("info", "s")}${!s1 ? "Isi dan cek ID game dulu." : !st.pay ? "Pilih metode pembayaran untuk lanjut." : "Pesanan diproses otomatis setelah pembayaran"}</div>
          ${isCbn() ? `<div class="earn">${ic("sparkle", "s")}+${Math.round(st.total / 1000)} Cybro Poin untuk rumahmu</div>` : ""}`;
        if (ready) $("#pay").onclick = pay;
      }
      $("#applyPromo").onclick = () => { const c = $("#promoIn").value.trim().toUpperCase(); if (c === "HEMATQRIS" || c === "CBNRUMAH") { st.promo = 2000; toast("Kode promo dipakai: potongan Rp2.000"); } else toast("Kode promo tidak berlaku. Coba <b>CBNRUMAH</b>.", "bad"); refresh(); };
    }
    const promoBox = () => `<div class="promo"><div class="inp"><span class="tagi">${ic("tag")}</span><input id="promoIn" placeholder="Kode promo" /></div><button id="applyPromo">Pakai</button></div>`;
    function pay() {
      const p = pk.find((x) => x.id === st.pkg);
      const o = { id: newId(), game: g.id, item: p.name, pkg: p.id, qty: st.qty, total: st.total, uid: st.uid, srv: st.srv, nick: st.nick, method: st.sub || st.pay, kind: st.pay, status: "wait", at: Date.now(), by: isCbn() ? who().name : "Tamu" };
      S.orders.unshift(o); save();
      location.hash = `#/bayar/${o.id}`;
    }
    draw();
  }
  function howIdModal() {
    modal(`<div class="m-h"><h3>Cara menemukan ID game</h3><button data-close>${ic("x")}</button></div>
      <div class="idcard"><span class="av">${ic("user")}</span><div><b>lyghtqtt</b><br/><em>ID: 39149698 (2034)</em><small>Mythic · Indonesia</small></div></div>
      <ol class="steps"><li><i>1</i>Buka game Mobile Legends, lalu ketuk foto profil di kiri atas.</li><li><i>2</i>ID game adalah angka pertama; angka dalam kurung adalah Server.</li><li><i>3</i>Contoh: 39149698 (2034) → ID 39149698, Server 2034.</li></ol>
      <button class="btn btn-y block" data-close>Mengerti</button>`);
  }

  /* ---------- Pembayaran ---------- */
  function qrSvg(seed) {
    let x = 0; for (const c of seed) x = (x * 31 + c.charCodeAt(0)) >>> 0;
    const rnd = () => ((x = (x * 1103515245 + 12345) >>> 0) / 4294967296);
    const N = 29; let r = "";
    const fp = (a, b) => `<rect x="${a}" y="${b}" width="7" height="7"/><rect x="${a + 1}" y="${b + 1}" width="5" height="5" fill="#fff"/><rect x="${a + 2}" y="${b + 2}" width="3" height="3"/>`;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const inF = (i < 8 && j < 8) || (i < 8 && j > N - 9) || (i > N - 9 && j < 8);
      if (!inF && rnd() > 0.52) r += `<rect x="${j}" y="${i}" width="1" height="1"/>`;
    }
    return `<svg viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges">${r}${fp(0, 0)}${fp(N - 7, 0)}${fp(0, N - 7)}</svg>`;
  }
  function bayar(id) {
    const o = S.orders.find((x) => x.id === id); if (!o) return notFound();
    if (o.status !== "wait") { location.hash = `#/status/${id}`; return; }
    const g = game(o.game);
    if (!o.deadline) { o.deadline = Date.now() + 15 * 60 * 1000; save(); }
    const qris = o.kind === "QRIS", va = o.kind === "Virtual Account" || o.kind === "Minimarket";
    const code = "8808" + o.id.replace(/\D/g, "").slice(-10);
    app.innerHTML = `<div class="wrap"><h1 class="ttl">Selesaikan Pembayaran</h1><div class="crumb">Top Up <span>/</span> ${esc(g.name)} <span>/</span> <b>Pembayaran</b></div>
      <div class="paygrid"><section class="card qrbox">
        <span class="cd">${ic("clock", "s")}Bayar dalam <b id="cd">15:00</b></span>
        ${qris ? `<div class="qr"><b>QRIS</b>${qrSvg(o.id)}<small>PASARGAMES · NMID ID10XXXXXXXX</small></div><p style="font-weight:500;margin-bottom:14px">Pindai kode QR dengan aplikasi bank atau e-wallet apa pun</p>`
          : va ? `<div class="va"><span class="mu">${o.kind === "Minimarket" ? "Kode bayar " + esc(o.method) : "Nomor VA " + esc(o.method)}</span><b>${code}</b><button class="link" id="cpVa">Salin nomor</button></div>`
          : `<div class="va"><span class="mu">Pembayaran ${esc(o.method)}</span><b style="font-size:20px;letter-spacing:0">Buka aplikasi ${esc(o.method)}</b><span class="mu" style="font-size:13px">Notifikasi pembayaran sudah dikirim ke nomor terdaftar.</span></div>`}
        <ol class="howto">${(qris ? ["Buka aplikasi bank atau e-wallet yang mendukung QRIS.", "Pilih menu Scan/Bayar, lalu pindai kode di atas.", `Periksa nama merchant PASARGAMES dan total ${rp(o.total)}, lalu konfirmasi.`]
          : va ? [`Buka m-banking atau datangi kasir ${esc(o.method)}.`, "Masukkan nomor di atas sebagai tujuan pembayaran.", `Pastikan total ${rp(o.total)}, lalu konfirmasi.`]
          : [`Buka aplikasi ${esc(o.method)}.`, "Ketuk notifikasi pembayaran dari PasarGames.", `Periksa total ${rp(o.total)}, lalu masukkan PIN.`]).map((t, i) => `<li><i>${i + 1}</i>${t}</li>`).join("")}</ol>
        <div class="pay-act"><button class="btn btn-y" id="paid">Saya sudah bayar</button><a class="btn btn-o" href="#/produk/${o.game}" id="chg">Ganti metode</a></div>
        <button class="demo" id="toExp">${ic("hourglass", "s")}Demo prototipe: lewati ke waktu habis</button>
      </section>
      <aside class="card"><h3 style="margin-bottom:18px">Detail Pesanan</h3>
        <div class="dl"><div><span>No. pesanan</span>${o.id}</div><div><span>Game</span>${esc(g.name)}</div><div><span>Item</span>${esc(o.item)} x${o.qty}</div><div><span>ID</span>${esc(o.uid)}${o.srv ? ` (${esc(o.srv)})` : ""}</div><div><span>Nickname</span>${esc(o.nick)}</div><div><span>Metode</span>${esc(o.method)}</div></div>
        <div class="dl-t"><span>Total</span><b>${rp(o.total)}</b></div>
        <div class="note">${ic("info", "s")}Status diperbarui otomatis setelah pembayaran terdeteksi.</div></aside></div></div>`;
    $("#chg").onclick = () => { sessionStorage.setItem("pg-prefill", JSON.stringify({ uid: o.uid, srv: o.srv, pkg: o.pkg })); S.orders = S.orders.filter((x) => x.id !== o.id); save(); };
    if ($("#cpVa")) $("#cpVa").onclick = () => { try { navigator.clipboard.writeText(code); } catch {} toast("Nomor disalin"); };
    const tick = () => {
      if (!document.body.contains($("#cd"))) return clearInterval(t);
      const left = Math.max(0, o.deadline - Date.now());
      $("#cd").textContent = String(Math.floor(left / 60000)).padStart(2, "0") + ":" + String(Math.floor(left / 1000) % 60).padStart(2, "0");
      if (!left) { clearInterval(t); expire(o); }
    };
    const t = setInterval(tick, 1000); tick();
    $("#toExp").onclick = () => { clearInterval(t); expire(o); };
    $("#paid").onclick = () => {
      clearInterval(t); o.status = "paid"; o.at = Date.now(); o.t1 = o.t2 = null; save();
      notifyParent(`${who().name} top up ${o.item} ${game(o.game).name} (${rp(o.total)})`);
      if (isCbn()) { S.points += Math.round(o.total / 1000); if (o.game === "mlbb") S.prio += 1; }
      save(); location.hash = `#/status/${o.id}`;
    };
  }
  function expire(o) {
    o.status = "exp"; save();
    app.innerHTML = `<div class="wrap"><section class="card expired"><div class="hg">${ic("hourglass", "xl")}</div><h2>Waktu pembayaran habis</h2>
      <p>Pesanan ${o.id} dibatalkan otomatis. Belum ada dana yang terpotong.</p>
      <div class="pay-act"><button class="btn btn-y" id="again">Bayar ulang ${rp(o.total)}</button><a class="btn btn-o" href="#/">Kembali ke beranda</a></div></section></div>`;
    $("#again").onclick = () => { o.status = "wait"; o.deadline = Date.now() + 15 * 60 * 1000; save(); bayar(o.id); };
  }

  /* ---------- Status pesanan ---------- */
  function status(id) {
    const o = S.orders.find((x) => x.id === id); if (!o) return notFound();
    if (o.status === "wait") { location.hash = `#/bayar/${o.id}`; return; }
    if (o.status === "exp") return expire(o);
    const g = game(o.game);
    const live = o.status === "paid" || o.status === "proc" || o.status === "retry";
    const draw = () => {
      const s = o.status;
      const pill = { paid: `<span class="pill pr">${ic("card", "s")}Dibayar</span>`, proc: `<span class="pill pr">${ic("clock", "s")}Diproses</span>`, pr: `<span class="pill pr">${ic("clock", "s")}Diproses</span>`, ok: `<span class="pill ok">${ic("check-circle", "s")}Berhasil</span>`, retry: `<span class="pill pr">${ic("clock", "s")}Mengirim ulang</span>`, ref: `<span class="pill ref">${ic("undo", "s")}Dana dikembalikan</span>` }[s] || "";
      const ban = {
        paid: ["pr", "card", "Pembayaran diterima. Pesanan sedang disiapkan.", o.at],
        proc: ["pr", "refresh", "Item sedang dikirim ke akun game kamu…", o.t1], pr: ["pr", "refresh", "Item sedang dikirim ke akun game kamu…", o.at],
        ok: ["ok", "check-circle", "Item sudah masuk ke akun game kamu", o.t2 || o.at],
        retry: ["bad", "alert", "Pengiriman pertama gagal. Mengirim ulang lewat pemasok cadangan…", o.t2],
        ref: ["ok", "undo", `Pengiriman tetap gagal. Dana ${rp(o.total)} sudah dikembalikan otomatis ke metode pembayaranmu.`, o.t2 || o.at],
      }[s];
      const k = (n) => ({ paid: [1, 0, 0], proc: [2, 1, 0], pr: [2, 1, 0], ok: [2, 2, 2], retry: [2, 2, -1], ref: [2, 2, -1] }[s][n]);
      const tk = (n, label, icon, time) => {
        const v = k(n), cur = (s === "paid" && n === 0) || ((s === "proc" || s === "pr") && n === 1) || (s === "ok" && n === 2);
        const fail = v === -1;
        return `<div class="tk ${fail ? "fail" : cur ? "cur" : v ? "done" : ""}"><i>${ic(fail ? "x" : icon)}</i><b>${fail ? "Gagal" : label}</b><small>${v ? hm(time || o.at) : "—"}</small></div>`;
      };
      const fin = s === "ok" || s === "ref";
      app.innerHTML = `<div class="wrap"><h1 class="ttl">Status Pesanan</h1><div class="crumb">Top Up <span>/</span> ${esc(g.name)} <span>/</span> <b>Status</b></div>
        <section class="card"><div class="st-id"><h2>${o.id}</h2><button id="cp" aria-label="Salin">${ic("copy")}</button>${pill}</div>
          <div class="st-ban ${ban[0]}">${ic(ban[1])}${ban[2]}<small>${dt(ban[3] || o.at)}</small></div>
          <div class="trk">${tk(0, "Dibayar", "card", o.at)}<div class="tline ${k(1) ? "on" : ""}"></div>${tk(1, "Diproses", "settings", o.t1)}<div class="tline ${k(2) ? "on" : ""}"></div>${tk(2, "Berhasil", "check", o.t2)}</div>
          <div class="st-note">${ic("info", "s")}Gagal? Kirim ulang otomatis lewat pemasok cadangan. Dana kembali otomatis jika tetap gagal.</div>
          <div class="st-dl"><div><span>Game</span><span>:</span>${esc(g.name)}</div><div><span>Nickname</span><span>:</span>${esc(o.nick)}</div>
            <div><span>Item</span><span>:</span>${esc(o.item)} x${o.qty}</div><div><span>Metode</span><span>:</span>${esc(o.method)}</div>
            <div><span>ID</span><span>:</span>${esc(o.uid)}${o.srv ? ` (${esc(o.srv)})` : ""}</div><div><span>Total</span><span>:</span><b class="tot">${rp(o.total)}</b></div></div>
          <div class="st-act"><button class="btn ${fin ? "btn-y" : "btn-g"}" id="again" ${fin ? "" : "disabled"}>Beli Lagi</button><button class="btn btn-o" id="rcpt">Lihat Bukti Transaksi</button></div>
          ${(s === "paid" || s === "proc") && !o.failSim ? `<div class="demo-bar">Demo prototipe: <button class="demo" id="dFail" style="margin:0">${ic("alert", "s")}Simulasikan pengiriman gagal</button></div>` : ""}
        </section>
        ${s === "ok" ? `<section class="card review"><div><b>Bagaimana pengalaman belanjamu?</b><div class="stars">${[1, 2, 3, 4, 5].map((n) => `<button data-st="${n}" class="${(o.rate || 0) >= n ? "on" : ""}">${ic("star")}</button>`).join("")}</div></div><button class="btn btn-w" id="rev">Kirim Ulasan</button></section>` : ""}
        ${s === "ok" && o.game === "mlbb" && isCbn() ? `<section class="card review"><div><b>Mau main bareng streamer?</b><p class="mu" style="font-size:14px">Top up ini menambah Poin Prioritas Mabar VIP. Tier kamu sekarang ${tierOf(S.prio)}.</p></div><a class="btn btn-o" href="#/mabar">Lihat Mabar VIP</a></section>` : ""}
      </div>`;
      $("#cp").onclick = () => { try { navigator.clipboard.writeText(o.id); } catch {} toast("Nomor pesanan disalin", "info"); };
      $("#rcpt").onclick = () => receipt(o);
      if (fin) $("#again").onclick = () => { sessionStorage.setItem("pg-prefill", JSON.stringify({ uid: o.uid, srv: o.srv, pkg: o.pkg || null, pay: null })); location.hash = `#/produk/${o.game}`; };
      $$("[data-st]").forEach((b) => (b.onclick = () => { o.rate = +b.dataset.st; save(); draw(); }));
      if ($("#rev")) $("#rev").onclick = () => toast("Terima kasih atas ulasanmu!");
      if ($("#dFail")) $("#dFail").onclick = () => { o.failSim = true; save(); toast("Pengiriman berikutnya akan disimulasikan gagal", "info"); draw(); };
    };
    draw();
    if (live) {
      const steps = () => {
        if (!document.body.contains($("#cp")) || !location.hash.includes(o.id)) return;
        if (o.status === "paid") { o.status = "proc"; o.t1 = Date.now(); }
        else if (o.status === "proc") { o.t2 = Date.now(); if (o.failSim) { o.status = "retry"; toast("Pengiriman gagal, mencoba pemasok cadangan", "bad"); } else { o.status = "ok"; toast("Item berhasil masuk ke akun game kamu"); } }
        else if (o.status === "retry") { o.status = "ref"; o.t2 = Date.now(); toast(`Dana ${rp(o.total)} dikembalikan otomatis`, "info"); }
        else return;
        save(); draw(); if (o.status !== "ok" && o.status !== "ref") setTimeout(steps, 2600);
      };
      setTimeout(steps, 2600);
    }
  }
  function receipt(o) {
    const g = game(o.game);
    const st = { ok: "Berhasil", ref: "Dana dikembalikan", pr: "Diproses", proc: "Diproses", paid: "Dibayar", retry: "Mengirim ulang" }[o.status] || "-";
    modal(`<div class="receipt"><div class="m-h"><h3>Bukti Transaksi</h3><button data-close>${ic("x")}</button></div><small>${o.id} · ${dt(o.t2 || o.at)}</small>
      <div class="dl"><div><span>Game</span><b>${esc(g.name)}</b></div><div><span>Item</span><b>${esc(o.item)} x${o.qty}</b></div><div><span>ID</span><b>${esc(o.uid)}${o.srv ? ` (${esc(o.srv)})` : ""}</b></div><div><span>Nickname</span><b>${esc(o.nick)}</b></div><div><span>Metode</span><b>${esc(o.method)}</b></div><div><span>Status</span><b>${st}</b></div><div><span>Total</span><b>${rp(o.total)}</b></div></div>
      <small style="margin-top:12px">PT Digdaya Duta Digital · [alamat resmi]</small><button class="btn block" onclick="window.print()">${ic("download", "s")}Unduh PDF</button></div>`, true);
  }

  /* ---------- Riwayat & cek transaksi ---------- */
  function riwayat(f = "semua") {
    if (!isCbn()) return masuk("#/riwayat");
    const map = { berhasil: ["ok"], diproses: ["pr", "paid", "proc", "retry"], gagal: ["ref"] };
    const list = S.orders.filter((o) => o.status !== "wait" && o.status !== "exp" && (f === "semua" || map[f].includes(o.status)));
    const ids = S.ids.mlbb || [];
    app.innerHTML = `<div class="wrap"><h1 class="ttl">Riwayat Pembelian</h1><p class="sub">Beli lagi dengan satu ketukan, ID game kamu sudah tersimpan.</p>
      <div class="tabs" style="margin:0 0 24px">${["semua", "berhasil", "diproses", "gagal"].map((k) => `<a class="chip sm ${k === f ? "on" : ""}" href="#/riwayat/${k}">${k[0].toUpperCase() + k.slice(1)}</a>`).join("")}</div>
      <div class="hist"><div class="orders">${list.map(ocard).join("") || `<div class="card empty">${ic("receipt")}<p>Belum ada pesanan di kategori ini.</p></div>`}</div>
      <aside class="card ids"><h3>ID Game Tersimpan</h3>${ids.map((x, i) => `<div class="idrow"><span>${esc(x.uid)}${x.srv ? ` (${esc(x.srv)})` : ""} · ${esc(x.nick)}</span><button data-ed="${i}" aria-label="Ubah">${ic("pencil")}</button><button data-del="${i}" aria-label="Hapus">${ic("trash")}</button></div>`).join("")}
        <button class="btn btn-o block" id="addId" style="margin-top:6px">Tambah ID</button></aside></div></div>`;
    $$("[data-again]").forEach((b) => (b.onclick = () => { const o = S.orders.find((x) => x.id === b.dataset.again); sessionStorage.setItem("pg-prefill", JSON.stringify({ uid: o.uid, srv: o.srv, pkg: o.pkg || D.packages(game(o.game)).find((p) => p.name === o.item)?.id })); location.hash = `#/produk/${o.game}`; }));
    $$("[data-del]").forEach((b) => (b.onclick = () => { ids.splice(+b.dataset.del, 1); save(); riwayat(f); toast("ID dihapus", "info"); }));
    $$("[data-ed]").forEach((b) => (b.onclick = () => idForm(+b.dataset.ed, f)));
    $("#addId").onclick = () => idForm(-1, f);
  }
  function idForm(i, f) {
    const ids = S.ids.mlbb = S.ids.mlbb || []; const x = ids[i] || { uid: "", srv: "" };
    modal(`<div class="m-h"><h3>${i < 0 ? "Tambah" : "Ubah"} ID Mobile Legends</h3><button data-close>${ic("x")}</button></div>
      <div class="row2"><div class="fld"><label>ID</label><div class="inp"><input id="fu" value="${esc(x.uid)}" inputmode="numeric" /></div></div><div class="fld"><label>Server</label><div class="inp"><input id="fs" value="${esc(x.srv)}" inputmode="numeric" /></div></div></div>
      <button class="btn btn-y block" id="fsave" style="margin-top:16px">Simpan</button>`);
    $("#fsave").onclick = () => { const uid = $("#fu").value.trim(), srv = $("#fs").value.trim(); if (!/^\d{6,10}$/.test(uid)) return toast("ID tidak valid", "bad"); const v = { uid, srv, nick: uid === "39149698" ? "lyghtqtt" : "Player" + uid.slice(-4) }; if (i < 0) ids.push(v); else ids[i] = v; save(); closeModal(); riwayat(f); };
  }
  const ocard = (o) => {
    const g = game(o.game);
    const pill = { ok: `<span class="pill ok">${ic("check-circle", "s")}Berhasil</span>`, ref: `<span class="pill bad">${ic("x-circle", "s")}Gagal, dana dikembalikan</span>` }[o.status] || `<span class="pill pr">${ic("clock", "s")}Diproses</span>`;
    const can = o.status === "ok" || o.status === "ref";
    return `<a class="card ocard" href="#/status/${o.id}">${gimg(g)}<div class="o-i"><b>${esc(g.name)}</b><span>${esc(o.item)}${o.qty > 1 ? " x" + o.qty : ""}</span><small>ID ${esc(o.uid)}${o.srv ? ` (${esc(o.srv)})` : ""} · ${esc(o.nick)}</small><small>${ic("calendar", "s")}${dt(o.at)}${o.by && o.by !== "Budi" && o.by !== "Tamu" ? ` · oleh ${esc(o.by)}` : ""}</small></div>
      <div class="o-p"><b>${rp(o.total)}</b>${pill}</div><button class="btn ${can ? "btn-y" : "btn-g"} sm" ${can ? `data-again="${o.id}" onclick="event.preventDefault()"` : "disabled onclick='event.preventDefault()'"}>Beli Lagi</button>
      ${o.status === "ref" ? `<div class="o-note">${ic("info", "s")}Sudah dikirim ulang lewat pemasok cadangan, dana kembali otomatis.</div>` : ""}</a>`;
  };
  function cek() {
    app.innerHTML = `<div class="wrap"><section class="card cekbox"><h1>Cek Transaksi</h1><p>Masukkan nomor pesanan untuk melihat status tanpa perlu masuk.</p>
      <div class="fld"><label>Nomor pesanan</label><div class="inp"><input id="no" placeholder="PG-20261208-0001" value="PG-20261208-0001" /></div><div class="errtxt" id="noErr"></div></div>
      <button class="btn btn-y block" id="go" style="margin:14px 0 16px">Cek Status</button>
      <a class="link y" href="#/riwayat" style="color:var(--y);display:flex;gap:6px;align-items:center">${ic("clock", "s")}Sudah punya akun? Lihat Riwayat Pembelian</a></section></div>`;
    $("#go").onclick = () => { const v = $("#no").value.trim().toUpperCase(); const o = S.orders.find((x) => x.id === v); if (o) location.hash = `#/status/${o.id}`; else $("#noErr").textContent = "Nomor pesanan tidak ditemukan."; };
  }

  /* ---------- Akun CBN ---------- */
  function masuk(back) {
    app.innerHTML = `<div class="wrap"><section class="card auth"><h1>Masuk dengan Akun CBN</h1><p>Satu akun untuk PasarGames, DramaHits, dan diCBN. Benefit rumah aktif otomatis dari tagihan CBN Fiber.</p>
      <div id="st"><div class="fld"><label>Nomor pelanggan CBN atau nomor HP terdaftar</label><div class="inp"><input id="acc" inputmode="numeric" placeholder="cth. 1029384756" /></div><div class="errtxt" id="accErr"></div></div>
      <button class="btn btn-y block lg" id="otp">Kirim kode OTP</button>
      <div class="note">${ic("info", "s")}Bukan pelanggan CBN? Kamu tetap bisa top up tanpa akun.</div></div></section></div>`;
    $("#otp").onclick = () => {
      const a = $("#acc").value.trim(); if (a.length < 6) { $("#accErr").textContent = "Masukkan nomor pelanggan atau nomor HP yang valid."; return; }
      $("#st").innerHTML = `<p style="margin-top:0">Kode OTP dikirim lewat WhatsApp ke nomor terdaftar <b>••••${esc(a.slice(-3))}</b>.</p>
        <div class="otp-demo">${ic("key", "s")}Demo prototipe: kode OTP <b>123456</b></div>
        <div class="fld"><label>Kode OTP</label><div class="inp"><input id="code" inputmode="numeric" maxlength="6" placeholder="6 digit" /></div><div class="errtxt" id="cErr"></div></div>
        <button class="btn btn-y block lg" id="ver">Masuk</button><div class="note">${ic("shield", "s")}Jangan bagikan kode OTP ke siapa pun, termasuk tim PasarGames.</div>`;
      $("#ver").onclick = () => {
        if ($("#code").value.trim() !== "123456") { $("#cErr").textContent = "Kode OTP salah. Untuk demo, pakai 123456."; return; }
        S.user = { acc: a, name: "Budi", plan: "CBN Fiber 100 Mbps" }; S.profile = "owner"; save();
        location.hash = typeof back === "string" ? back : "#/akun/aktif";
      };
    };
  }
  function akunShell(tab, inner) {
    const p = who(), tabs = [["benefit", "Benefit"], ["keluarga", "Grup Keluarga"], ["notif", "Notifikasi"], ["poin", "Cybro Poin"]];
    return `<div class="wrap"><h1 class="ttl">Akun CBN</h1><p class="sub">Satu kunci untuk seluruh rumah.</p>
      <section class="card acc-head"><i class="ava">${esc(S.user.name[0])}</i><div><h2>Rumah ${esc(S.user.name)}</h2><p>${esc(S.user.plan)} · ${S.family.length} anggota · profil aktif <b style="color:#fff">${esc(p.name)}</b></p></div><span class="pill ok">${ic("check-circle", "s")}Langganan aktif</span></section>
      <div class="tabs" style="margin:22px 0">${tabs.map(([k, l]) => `<a class="chip sm ${k === tab ? "on" : ""}" href="#/akun/${k}">${l}${k === "notif" && S.notifs.length ? ` <span class="badge ${k === tab ? "g" : "y"}">${S.notifs.length}</span>` : ""}</a>`).join("")}</div>${inner}</div>`;
  }
  function akun(tab) {
    if (!isCbn()) return masuk("#/akun");
    const child = isChild(), lvl = S.points >= 20000 ? 4 : S.points >= 5000 ? 3 : S.points >= 1000 ? 2 : 1;
    if (tab === "aktif" || tab === "benefit") {
      app.innerHTML = akunShell("benefit", `
        ${tab === "aktif" ? `<div class="st-ban ok" style="margin-bottom:18px">${ic("check-circle")}Benefit rumah aktif. Akun CBN dikenali dari tagihan ${esc(S.user.plan)}.<small>${dt(Date.now())}</small></div>` : ""}
        <div class="ben">
          <div class="icard"><span class="ico">${ic("tv")}</span><b>DramaHits</b><p>Semua episode tanpa koin untuk tiap anggota rumah${child ? " (judul Semua Umur dan 13+)" : ""}.</p><span class="pill ok">Aktif</span></div>
          <div class="icard"><span class="ico">${ic("tag")}</span><b>Harga pelanggan</b><p>Potongan 5% di semua game PasarGames, garansi pasti masuk.</p><span class="pill ok">Aktif</span></div>
          <div class="icard"><span class="ico">${ic("mic")}</span><b>Mabar VIP</b><p>Otomatis tier Silver: booking dibuka 3 jam lebih awal.</p><span class="pill ok">${tierOf(S.prio)}</span></div>
          <div class="icard"><span class="ico">${ic("sparkle")}</span><b>Cybro Poin Rumah</b><p>${S.points.toLocaleString("id-ID")} poin · Level ${lvl}</p><a class="pill pr" href="#/akun/poin">Lihat poin</a></div>
        </div>
        <div class="cbn-band" style="margin-top:22px">${ic("users", "xl y")}<div><h3>Ajak seluruh rumah</h3><p>Undang anggota keluarga supaya benefit dipakai bersama, masing-masing dengan akun sendiri.</p></div><a class="btn btn-y" href="#/akun/keluarga">Kelola Grup Keluarga</a></div>`);
    } else if (tab === "keluarga") {
      app.innerHTML = akunShell("keluarga", `<section class="card"><h3>Anggota rumah (${S.family.length}/6)</h3>
        <p class="mu" style="font-size:14px;margin-top:4px">Tiap anggota punya akun dan riwayat sendiri. Pemilik akun mengatur anggota dan persetujuan data.</p>
        <div class="list">${S.family.map((f) => `<div class="mrow"><i class="ava ${f.type === "child" ? "child" : ""}">${esc(f.name[0])}</i><span><b>${esc(f.name)}</b><small>${esc(f.role)}</small></span>${f.type === "child" ? `<span class="pill pr">${ic("bell", "s")}Notifikasi ke orang tua</span>` : f.type === "owner" ? `<span class="pill ok">Pemilik</span>` : `<span class="pill mu">Anggota</span>`}</div>`).join("")}</div>
        ${child ? "" : `<button class="btn btn-y" id="inv">${ic("send", "s")}Undang anggota lewat WhatsApp</button>`}</section>`);
      if ($("#inv")) $("#inv").onclick = () => {
        modal(`<div class="m-h"><h3>Undang anggota rumah</h3><button data-close>${ic("x")}</button></div>
          <div class="fld" style="margin-bottom:14px"><label>Nama</label><div class="inp"><input id="mn" placeholder="cth. Rina" /></div></div>
          <div class="fld"><label>Jenis profil</label><div class="inp"><select id="mt" style="width:100%;background:#061118;border:1.5px solid var(--line2);border-radius:10px;padding:13px 14px"><option value="member">Anggota rumah (dewasa)</option><option value="child">Profil anak (13–17 th)</option></select></div></div>
          <p class="mu" style="font-size:13px;margin:12px 0">Link undangan dikirim lewat WhatsApp. Anggota masuk dengan nomor HP + OTP.</p>
          <button class="btn btn-y block" id="ms">Kirim undangan</button>`);
        $("#ms").onclick = () => { const n = $("#mn").value.trim(); if (!n) return; if (S.family.length >= 6) return toast("Grup Keluarga maksimal 6 orang", "bad"); const t = $("#mt").value; S.family.push({ id: "m" + Date.now(), name: n, type: t, role: t === "child" ? "Profil anak" : "Anggota rumah" }); save(); closeModal(); akun("keluarga"); toast(`Undangan terkirim ke <b>${esc(n)}</b>`); };
      };
    } else if (tab === "notif") {
      app.innerHTML = akunShell("notif", `<section class="card notif"><h3>Notifikasi belanja anak</h3>
        <p class="mu" style="font-size:14px;margin-top:4px">Anak tetap bebas top up. Setiap transaksi dari profil anak langsung dikabarkan ke sini dan ke aplikasi diCBN.</p>
        ${S.notifs.length ? `<div class="list">${S.notifs.map((n) => `<div class="mrow"><span class="ico">${ic("bell")}</span><span><b>${esc(n.text)}</b><small>${dt(n.at)}</small></span></div>`).join("")}</div>`
          : `<div class="empty">${ic("bell")}<p>Belum ada transaksi dari profil anak.<br/><small>Coba: klik avatar di kanan atas → Ganti profil → Dimas, lalu top up.</small></p></div>`}</section>`);
    } else if (tab === "poin") {
      app.innerHTML = akunShell("poin", `<section class="card"><div class="poinbig"><span class="ico">${ic("sparkle", "xl")}</span><div><small class="mu">Saldo Cybro Poin Rumah</small><br/><b>${S.points.toLocaleString("id-ID")}</b> <span class="mu">· Level ${lvl}</span></div></div>
        <div class="lv">${["1 layanan", "2 layanan", "3 layanan", "Semua layanan + loyal"].map((t, i) => `<div class="${i < lvl ? "on" : ""}"><b>Level ${i + 1}</b><small>${t}</small></div>`).join("")}</div>
        <h3 style="font-size:16px;margin-bottom:10px">Cara dapat poin</h3>
        <div class="cards3">${[["receipt", "Bayar tagihan CBN Fiber"], ["tv", "Nonton DramaHits"], ["gamepad", "Top up di PasarGames"]].map(([i, t]) => `<div class="icard"><span class="ico">${ic(i)}</span><b>${t}</b></div>`).join("")}</div>
        <p class="mu" style="font-size:13px;margin-top:14px">Poin dipakai untuk potongan tagihan atau checkout. Ada batas poin harian per akun.</p></section>`);
    } else notFound();
  }

  /* ---------- Mabar VIP ---------- */
  function streamCard(s) {
    return `<div class="scard"><div class="s-top"><span class="s-av">${esc(s.name.slice(0, 2).toUpperCase())}</span><em class="${s.live ? "" : "off"}">${s.live ? "● LIVE " + s.viewers.toLocaleString("id-ID") : "Live " + s.next}</em></div>
      <div class="s-bd"><b>${esc(s.name)}</b><small>${esc(s.hero)}</small><div class="s-ft"><span>${rp(s.price)}/match</span><button class="btn btn-y sm" data-book="${s.id}">Booking</button></div></div></div>`;
  }
  function mabar() {
    const tier = tierOf(S.prio), need = { Reguler: 1, Silver: 3, Gold: 6 }[tier];
    app.innerHTML = `<div class="wrap"><h1 class="ttl">Mabar VIP</h1><p class="sub">Main bareng streamer favorit lewat kasir resmi PasarGames. Antrean jelas, tanpa berbagi akun, refund otomatis bila sesi batal.</p>
      <section class="card"><small class="mu">Tier prioritas kamu</small><h3 style="font-size:24px">${tier}</h3>
        <div class="bar"><span style="width:${Math.min(100, (S.prio / 6) * 100)}%"></span></div>
        <p class="mu" style="font-size:14px">${S.prio} Poin Prioritas (90 hari). ${need ? `Butuh ${Math.max(0, need - S.prio)} poin lagi untuk naik tier.` : "Tier tertinggi."} ${isCbn() ? "Rumah CBN otomatis minimal Silver." : `<a class="y" href="#/masuk">Masuk Akun CBN</a> untuk otomatis Silver.`}</p></section>
      <div class="tiers">${[["Reguler", "0 poin", "Saat live dimulai"], ["Silver", "1–2 poin · otomatis rumah CBN", "3 jam sebelum"], ["Gold", "3–5 poin", "6 jam sebelum"], ["Diamond", "≥6 poin", "12 jam sebelum"]].map(([n, p, w]) => `<div class="${n === tier ? "on" : ""}"><b>${n}</b><small>${p}</small><span>${w}</span></div>`).join("")}</div>
      <p class="mu" style="font-size:13px;margin-bottom:30px">50% slot tiap sesi selalu dibuka untuk umum. Prioritas hanya mengatur urutan booking.</p>
      ${S.tickets.length ? `<div class="sec-h"><h2>Tiket saya</h2></div><div class="cards3" style="margin-bottom:30px">${S.tickets.map((t) => `<div class="icard"><span class="ico">${ic("ticket")}</span><b>${esc(t.s)}</b><p>${t.n} match · antrean #${t.pos} · ${esc(t.when)}</p></div>`).join("")}</div>` : ""}
      <div class="sec-h"><h2>Streamer</h2></div><div class="streams">${D.streamers.map(streamCard).join("")}</div></div>`;
    bindBooking();
  }
  function bindBooking() {
    $$("[data-book]").forEach((b) => (b.onclick = () => {
      const s = D.streamers.find((x) => x.id === b.dataset.book); let n = 1;
      const late = isChild() && now().getHours() >= 21;
      const draw = () => {
        modal(`<div class="m-h"><h3>Booking ${esc(s.name)}</h3><button data-close>${ic("x")}</button></div><p class="mu" style="font-size:14px">${esc(s.hero)} · sisa ${s.slots} slot</p>
          <div class="qty-row" style="border:0;margin:14px 0"><span>Jumlah match</span><div class="stepper"><button id="bm">${ic("minus")}</button><b>${n}</b><button id="bp">${ic("plus")}</button></div></div>
          <div class="sum-t"><span>Total</span><b style="font-size:26px">${rp(s.price * n)}</b></div>
          ${isChild() ? `<div class="otp-demo">${ic("bell", "s")}Booking ini dikabarkan ke orang tua.</div>` : ""}${late ? `<div class="nbar bad" style="margin:0 0 12px">Profil anak tidak bisa booking di atas pukul 21.00.</div>` : ""}
          <button class="btn btn-y block" id="bk" ${late ? "disabled" : ""}>Bayar ${rp(s.price * n)}</button><div class="note">${ic("info", "s")}Streamer menerima 80%. Tidak perlu login ke akun game kamu.</div>`);
        $("#bm").onclick = () => { n = Math.max(1, n - 1); draw(); };
        $("#bp").onclick = () => { n = Math.min(s.slots, n + 1); draw(); };
        $("#bk").onclick = () => {
          const pos = Math.max(1, 6 - ["Reguler", "Silver", "Gold", "Diamond"].indexOf(tierOf(S.prio)) * 2);
          S.tickets.unshift({ s: s.name, n, pos, when: s.live ? "sesi sekarang" : "sesi " + s.next });
          notifyParent(`${who().name} booking ${n} match Mabar VIP dengan ${s.name} (${rp(s.price * n)})`);
          save(); closeModal(); toast(`Tiket terbit. Posisi antrean <b>#${pos}</b>`); if (location.hash.startsWith("#/mabar")) mabar();
        };
      };
      draw();
    }));
  }

  function notFound() { app.innerHTML = `<div class="wrap"><section class="card cekbox empty">${ic("alert")}<p>Halaman tidak ditemukan. <a class="y" href="#/">Kembali ke beranda</a></p></section></div>`; }

  /* ---------- Router ---------- */
  function route() {
    const [, a = "", b = ""] = (location.hash || "#/").split("/");
    window.scrollTo(0, 0); closeModal();
    const v = {
      "": () => home(), produk: () => produk(b), bayar: () => bayar(b), status: () => status(b), riwayat: () => riwayat(b || "semua"), cek,
      masuk, akun: () => akun(b || "benefit"), mabar,
      voucher: () => simple("Voucher", "Voucher digital untuk game dan platform. Halaman lengkap segera hadir.", D.vouchers, "ticket"),
      promo: () => simple("Promo", "Promo yang sedang berjalan. Syarat berlaku di tiap promo.", D.promos, "tag"),
      security: () => simple("Security", "Situs resmi PasarGames: pasargames.id. Kami tidak pernah meminta password atau kode OTP.", D.securityTips, "shield"),
      berita: () => simple("Berita", "Kabar terbaru seputar game dan promo.", D.news, "news"),
    }[a];
    (v || notFound)();
    renderHeader();
  }
  window.addEventListener("hashchange", route);
  route();

  /* ---------- Bantuan ---------- */
  $("#helpFab").innerHTML = `${ic("headphones", "l")}Bantuan`;
  const help = $("#help");
  help.innerHTML = `<div class="help-h">${ic("headphones")}<div><b>Bantuan PasarGames</b><small>Biasanya membalas dalam 1 menit</small></div><button id="hx">${ic("x")}</button></div>
    <div class="help-b" id="hb"><div class="msg">Halo! Ada yang bisa kami bantu? Pilih topik atau tulis pesanmu.</div>
      <button class="qbtn" data-h="0">Cek status pesanan</button><button class="qbtn" data-h="1">Item belum masuk</button><button class="qbtn" data-h="2">Cara menemukan ID game</button></div>
    <div class="help-f"><input id="hi" placeholder="Tulis pesan..." /><button id="hs">${ic("send")}</button></div>`;
  const ans = ["Buka menu Cek Transaksi lalu masukkan nomor pesanan, misalnya PG-20261208-0001.", "Item dikirim ulang otomatis lewat pemasok cadangan. Kalau tetap gagal, dana kembali otomatis ke metode pembayaranmu.", "Buka profil di dalam game. Angka pertama adalah ID, angka dalam kurung adalah Server."];
  const say = (t, me) => { const d = document.createElement("div"); d.className = "msg" + (me ? " me" : ""); d.textContent = t; $("#hb").appendChild(d); $("#hb").scrollTop = 1e6; };
  $$("[data-h]", help).forEach((b) => (b.onclick = () => { say(b.textContent, true); setTimeout(() => say(ans[b.dataset.h]), 400); }));
  $("#hs").onclick = () => { const v = $("#hi").value.trim(); if (!v) return; say(v, true); $("#hi").value = ""; setTimeout(() => say("Terima kasih, pesanmu diteruskan ke agen beserta riwayat pesanan. Estimasi balasan di bawah 2 menit."), 500); };
  $("#hi").onkeydown = (e) => { if (e.key === "Enter") $("#hs").click(); };
  $("#helpFab").onclick = () => { help.hidden = !help.hidden; };
  $("#hx").onclick = () => { help.hidden = true; };
  $$("[data-help]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); help.hidden = false; }));
})();
