const WA = "6281271104109", MAX = 99, ICON = { Semua: "🧊", Bakso: "🍢", Nugget: "🍗", Sosis: "🌭", Dimsum: "🥟", "Olahan Ikan": "🐟", Snack: "🍟", Roti: "🍞", Bolu: "🍰", Bumbu: "🧂", Minyak: "🫗", Saos: "🥫" };
const CART_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h2l2.4 12.5a2 2 0 0 0 2 1.5h8.7a2 2 0 0 0 2-1.5L22 7H6" /><circle cx="10" cy="21" r="1" /><circle cx="19" cy="21" r="1" /></svg>';
const TRASH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /></svg>';
const COPY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>';
const SHIP_OPTIONS = [
    { id: "Ambil di toko", desc: "Ambil langsung di toko setelah pesanan siap.", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l2-5h14l2 5" /><path d="M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9" /><path d="M9 20v-6h6v6" /><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /></svg>' },
    { id: "FannyKurir", desc: "Diantar kurir toko, ongkir sesuai jarak.", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1" y="6" width="14" height="11" rx="2" /><path d="M15 9h4l3 3v5h-7V9z" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></svg>' },
    { id: "Pesan kurir sendiri", desc: "Pesan Gojek/Grab/Maxim ke lokasi toko.", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" /></svg>' }
];
const STORE_NAME = "Fanny Frozen Food";
const STORE_ADDR = "Sebelah Rumah Makan Putri Minang, Jl. Raya Diponegoro, Sukomoro, Kec. Talang Klp., Kab. Banyuasin, Sumatera Selatan 30961";
let pub = [], cat = "Semua", cart = {}, ship = "Ambil di toko", pay = "Transfer";
try { cart = JSON.parse(localStorage.getItem("fff_cart") || "{}") || {} } catch (e) { cart = {} }
const $ = id => document.getElementById(id);
const rp = n => "Rp" + Number(n).toLocaleString("id-ID");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const toneClass = k => "t-" + String(k || "").trim().toLowerCase().replace(/\s+/g, "-");
const getCats = () => [...new Set(pub.filter(p => !p.diarsipkan && p.kategori).map(p => p.kategori))].sort((a, b) => a.localeCompare(b, "id"));
const save = () => { try { localStorage.setItem("fff_cart", JSON.stringify(cart)) } catch (e) { } };
const toast = m => { const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2000) };
const find = id => pub.find(p => p.id == id && !p.diarsipkan);
const items = () => Object.entries(cart).map(([id, q]) => ({ p: find(id), q, id })).filter(i => i.p);
const thumb = p => p.foto ? `<img src="${esc(p.foto)}" alt="" onerror="this.remove()">` : ICON[p.kategori] || "🧊";

function ctl(p) {
    const q = cart[p.id] || 0;
    if (!p.tersedia) return "";
    return q ? `<div class="qty"><button data-dec="${p.id}" aria-label="Kurangi">−</button><span>${q}</span><button data-inc="${p.id}" aria-label="Tambah">+</button></div>`
        : `<button class="add" data-add="${esc(p.id)}" aria-label="Tambah ${esc(p.nama)} ke keranjang">${CART_ICON}</button>`
}
function renderChips() {
    const cats = getCats();
    if (cat !== "Semua" && !cats.includes(cat)) cat = "Semua";
    const n = c => pub.filter(p => !p.diarsipkan && (c === "Semua" || p.kategori === c)).length;
    $("chips").innerHTML = ["Semua", ...cats].map(c => `<button class="chip" data-cat="${esc(c)}" aria-pressed="${c === cat}"><span>${ICON[c] || "📦"}</span>${esc(c)}<em>${n(c)}</em></button>`).join("")
}
function renderGrid() {
    const q = $("q").value.trim().toLowerCase();
    const list = pub.filter(p => !p.diarsipkan && (cat === "Semua" || p.kategori === cat) && p.nama.toLowerCase().includes(q));
    $("secT").textContent = cat === "Semua" ? "Semua barang" : cat; $("secN").textContent = list.length + " barang";
    $("grid").innerHTML = list.length ? list.map(p => `<article class="card ${p.tersedia ? "" : "off"}"><div class="info"><small>${esc(p.kategori)}</small><h3>${esc(p.nama)}</h3><span class="price">${rp(p.harga)}</span>${p.tersedia ? `<div class="card-actions"><span class="ctl" data-ctl="${esc(p.id)}">${ctl(p)}</span><button class="card-checkout" data-checkout="${esc(p.id)}">${CART_ICON}<span>Check Out</span></button></div>` : '<span class="soldout">Sedang habis</span>'}</div>
    <div class="pic ${toneClass(p.kategori)}"><span class="emo">${ICON[p.kategori] || "📦"}</span>${p.foto ? `<img src="${esc(p.foto)}" alt="${esc(p.nama)}" loading="lazy" onerror="this.remove()">` : ""}</div></article>`).join("")
        : `<div class="empty">Barang tidak ditemukan. Coba kata lain, atau pilih kategori Semua.</div>`
}
function syncCtl() { document.querySelectorAll("[data-ctl]").forEach(el => { const p = find(el.dataset.ctl); if (p) el.innerHTML = ctl(p) }) }
function renderFloat() {
    const its = items().filter(i => i.p.tersedia), n = its.reduce((s, i) => s + i.q, 0), tot = its.reduce((s, i) => s + i.q * i.p.harga, 0);
    $("cnt").textContent = n; $("float").hidden = !n; $("fTxt").textContent = `Lihat keranjang · ${n} barang`; $("fTot").textContent = rp(tot)
}
function renderCart() {
    renderFloat();
    const its = items();
    const totalKinds = its.length;
    const totalQty = its.reduce((s, i) => s + i.q, 0);
    if ($("cartMeta")) $("cartMeta").textContent = `${totalKinds} jenis · ${totalQty} produk`;
    if (!its.length) { $("clist").innerHTML = `<div class="empty" style="padding:36px 0">Keranjang masih kosong. Pilih barang dari katalog dulu.</div>`; $("cfoot").innerHTML = ""; return }
    $("clist").innerHTML = `<div class="clist-head"><span class="flabel" style="margin:0">Produk Dipilih</span><button type="button" class="btn-clear" data-clear-cart="1">Batal Semua</button></div><div class="cart-cards">` +
        its.map(({ p, q, id }) => `<div class="row ${p.tersedia ? "" : "off"}"><button class="rm" data-del="${id}" aria-label="Hapus ${esc(p.nama)}" title="Hapus">${TRASH_ICON}</button><div class="em ${toneClass(p.kategori)}">${thumb(p)}</div>
        <div class="t"><b>${esc(p.nama)}</b><small class="meta-cat">${esc(p.kategori)}</small><div class="t-bottom"><span class="row-price">${p.tersedia ? rp(p.harga) : "Sedang habis"}</span><div class="qty"><button data-dec="${id}" aria-label="Kurangi">−</button><span>${q}</span><button data-inc="${id}" aria-label="Tambah">+</button></div></div></div></div>`).join("") + `</div>`;
    const keep = its.filter(i => i.p.tersedia), keepQty = keep.reduce((s, i) => s + i.q, 0), tot = keep.reduce((s, i) => s + i.q * i.p.harga, 0);
    const v = $("nama") ? { n: $("nama").value, h: $("hp") ? $("hp").value : "", c: $("cat2").value, a: $("addr") ? $("addr").value : "" } : { n: "", h: "", c: "", a: "" };
    const isCourier = ship === "FannyKurir", isSelfCourier = ship === "Pesan kurir sendiri";
    const payOpts = ship === "Ambil di toko" ? ["Transfer", "QRIS", "Tunai di toko"] : ["Transfer", "QRIS"];
    if (!payOpts.includes(pay)) pay = "Transfer";
    const ongkirText = isCourier ? "Konfirmasi admin" : isSelfCourier ? "Bayar ke kurir" : "Rp0";
    $("cfoot").innerHTML = `<div class="sum-card">
      <div class="sum-row"><span>Total Produk</span><b>${keepQty} produk</b></div>
      <div class="sum-row"><span>Subtotal Produk</span><b>${rp(tot)}</b></div>
      <div class="sum-row"><span>Ongkir</span><b>${ongkirText}</b></div>
      <div class="sum-div"></div>
      <div class="sum"><span>TOTAL PEMBAYARAN</span><span>${rp(tot)}</span></div>
      <p class="note">Harga final dikonfirmasi admin${isCourier ? ", belum termasuk ongkir" : ""}.</p>
    </div>
    <div class="checkout-head">INFORMASI CHECKOUT</div>
    <div class="form"><span class="flabel">1. Data Penerima</span><input id="nama" placeholder="Nama kamu (wajib)" value="${esc(v.n)}" autocomplete="name">
    <input id="hp" type="tel" inputmode="numeric" placeholder="Nomor WhatsApp / HP aktif (wajib)" value="${esc(v.h)}" autocomplete="tel">
    <span class="flabel">2. Metode Pengiriman</span>
    <div class="ship-list" role="group" aria-label="Pengiriman">${SHIP_OPTIONS.map(o => `<button type="button" class="ship-card" data-ship="${o.id}" aria-pressed="${o.id === ship}"><span class="ship-ico">${o.icon}</span><span class="ship-txt"><b>${o.id}</b><small>${o.desc}</small></span><span class="ship-radio" aria-hidden="true"></span></button>`).join("")}</div>
    ${isCourier ? `<textarea id="addr" rows="2" placeholder="Alamat lengkap / patokan (wajib)">${esc(v.a)}</textarea><p class="ship-note">Ongkir ditentukan oleh admin sesuai jarak pesanan.</p>` : ""}
    ${isSelfCourier ? `<p class="ship-note"><b>Pesan Kurir Sendiri:</b> tunggu konfirmasi pesanan siap, lalu pesan kurir Anda sendiri ke lokasi toko. Ongkir dibayar langsung oleh Anda ke layanan kurir yang dipilih.</p><div class="store-box"><b>${esc(STORE_NAME)}</b><span>${esc(STORE_ADDR)}</span><div class="store-actions"><button type="button" class="btn-copy" data-copy-addr="1">${COPY_ICON}<span>Salin Alamat</span></button></div></div>` : ""}
    ${ship === "Ambil di toko" ? `<p class="ship-note">Kami akan mengabari melalui WhatsApp setelah pesanan selesai disiapkan.</p>` : ""}
    <span class="flabel">3. Metode Pembayaran</span>
    <div class="seg${payOpts.length === 2 ? " seg-2" : ""}" role="group" aria-label="Pembayaran">${payOpts.map(m => `<button type="button" data-pay="${m}" aria-pressed="${m === pay}">${m}</button>`).join("")}</div>
    <span class="flabel">4. Catatan (Opsional)</span>
    <textarea id="cat2" rows="2" placeholder="Contoh: titip ke tetangga, potong tipis, dll.">${esc(v.c)}</textarea>
    <div class="warn" id="long" hidden>Pesanan terlalu panjang untuk satu pesan WhatsApp. Pecah jadi dua pesanan.</div>
    <a class="wa" id="wa" target="_blank" rel="noopener" aria-disabled="true"></a></div>`;
    buildWA()
}
function buildWA() {
    const keep = items().filter(i => i.p.tersedia), nama = $("nama").value.trim(), hp = $("hp") ? $("hp").value.trim() : "", tot = keep.reduce((s, i) => s + i.q * i.p.harga, 0);
    const isCourier = ship === "FannyKurir", addr = $("addr") ? $("addr").value.trim() : "";
    const sh = ship, cn = $("cat2").value.trim();
    const line = "──────────────────";
    const msg = `*PESANAN BARU — FANNY FROZEN FOOD*\n${line}\n` +
        keep.map((i, k) => `${k + 1}. ${i.p.nama}\n   ${i.q}x ${rp(i.p.harga)} = *${rp(i.p.harga * i.q)}*`).join("\n\n") +
        `\n${line}\n*Total Estimasi: ${rp(tot)}*\n_Harga final & ongkir dikonfirmasi admin_\n\n*Nama:* ${nama}\n*No. HP:* ${hp}\n*Pengiriman:* ${sh}` +
        (isCourier && addr ? `\n*Alamat:* ${addr}` : "") + `\n*Pembayaran:* ${pay}` + (cn ? `\n*Catatan:* ${cn}` : "");
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, long = url.length > 2000, ok = nama && hp && (!isCourier || addr) && keep.length && !long, a = $("wa");
    $("long").hidden = !long; a.setAttribute("aria-disabled", !ok);
    const label = !keep.length ? "Tidak ada barang tersedia" : long ? "Pesanan terlalu panjang" : !nama ? "Isi nama dulu untuk lanjut" : !hp ? "Isi nomor HP dulu untuk lanjut" : "Isi alamat dulu untuk lanjut";
    a.innerHTML = ok
        ? `${CART_ICON}<span>Checkout</span>`
        : label;
    a.setAttribute("aria-label", ok ? "Checkout via WhatsApp" : label);
    ok ? a.href = url : a.removeAttribute("href")
}
function setQty(id, q) { q <= 0 ? delete cart[id] : cart[id] = Math.min(q, MAX); save(); syncCtl(); renderCart() }
const panel = on => { $("panel").classList.toggle("on", on); $("scrim").classList.toggle("on", on) };

document.addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return; const d = t.dataset;
    if (d.cat) { cat = d.cat; renderChips(); renderGrid() }
    else if (d.add) { cart[d.add] = 1; save(); syncCtl(); renderCart() }
    else if (d.checkout) {
        if (!cart[d.checkout]) { cart[d.checkout] = 1; save(); syncCtl(); renderCart() }
        panel(true)
    }
    else if (d.inc) setQty(d.inc, (cart[d.inc] || 0) + 1);
    else if (d.dec) setQty(d.dec, (cart[d.dec] || 0) - 1);
    else if (d.del) setQty(d.del, 0);
    else if (d.clearCart) { cart = {}; save(); syncCtl(); renderCart(); toast("Keranjang dikosongkan") }
    else if (d.ship) { ship = d.ship; renderCart() }
    else if (d.pay) { pay = d.pay; renderCart() }
    else if (d.copyAddr) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(`${STORE_NAME}\n${STORE_ADDR}`).then(() => toast("Alamat toko disalin")).catch(() => toast("Gagal menyalin alamat"));
        } else {
            toast("Salin manual: browser tidak mendukung salin otomatis");
        }
    }
});
document.addEventListener("input", e => {
    const t = e.target, d = t.dataset;
    if (t.id === "q") renderGrid();
    else if (["nama", "hp", "cat2", "addr"].includes(t.id)) buildWA();
});
$("openCart").onclick = $("floatBtn").onclick = () => panel(true);
$("closeCart").onclick = $("scrim").onclick = () => panel(false);

// bagian muat products.json
async function loadProducts() {
    try {
        const res = await fetch("products.json");
        if (!res.ok) throw new Error(res.status);
        pub = await res.json();
        renderChips();
        renderGrid();
        renderCart();
    } catch {
        $("grid").innerHTML = `<div class="empty">Gagal memuat katalog produk.</div>`;
    }
}

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.scrollTo(0, 0);

loadProducts();