const WA = "6281271104109", MAX = 99, ICON = { Semua: "🧊", Bakso: "🍢", Nugget: "🍗", Sosis: "🌭", Dimsum: "🥟", "Olahan Ikan": "🐟", Snack: "🍟", Roti: "🍞", Bumbu: "🧂", Minyak: "🫗", Saos: "🥫" };
const CART_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h2l2.4 12.5a2 2 0 0 0 2 1.5h8.7a2 2 0 0 0 2-1.5L22 7H6" /><circle cx="10" cy="21" r="1" /><circle cx="19" cy="21" r="1" /></svg>';
let pub = [], cat = "Semua", cart = {}, ship = "Diantar";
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
    if (!its.length) { $("clist").innerHTML = `<div class="empty" style="padding:30px 0">Keranjang masih kosong. Pilih barang dari katalog dulu.</div>`; $("cfoot").innerHTML = ""; return }
    $("clist").innerHTML = its.map(({ p, q, id }) => `<div class="row ${p.tersedia ? "" : "off"}"><div class="em ${toneClass(p.kategori)}">${thumb(p)}</div>
    <div class="t"><b>${esc(p.nama)}</b><small>${p.tersedia ? rp(p.harga) + " per item" : "Sedang habis, tidak ikut dipesan"}</small><button class="rm" data-del="${id}">Hapus</button></div>
    <div class="qty"><button data-dec="${id}" aria-label="Kurangi">−</button><span>${q}</span><button data-inc="${id}" aria-label="Tambah">+</button></div></div>`).join("");
    const keep = its.filter(i => i.p.tersedia), tot = keep.reduce((s, i) => s + i.q * i.p.harga, 0);
    const v = $("nama") ? { n: $("nama").value, c: $("cat2").value, o: $("other").value } : { n: "", c: "", o: "" };
    $("cfoot").innerHTML = `<div class="sum"><span>Total</span><span>${rp(tot)}</span></div>
    <p class="note">Harga final dikonfirmasi admin, belum termasuk ongkir.</p>
    <div class="form"><input id="nama" placeholder="Nama kamu (wajib)" value="${esc(v.n)}" autocomplete="name">
    <div class="seg" role="group" aria-label="Pengiriman">${["Diantar", "Ambil di toko", "Lainnya"].map(s => `<button data-ship="${s}" aria-pressed="${s === ship}">${s}</button>`).join("")}</div>
    <input id="other" placeholder="Tulis sendiri, misalnya titip ke tetangga" ${ship === "Lainnya" ? "" : "hidden"} value="${esc(v.o)}">
    <textarea id="cat2" rows="2" placeholder="Catatan (boleh dikosongkan)">${esc(v.c)}</textarea>
    <div class="warn" id="long" hidden>Pesanan terlalu panjang untuk satu pesan WhatsApp. Pecah jadi dua pesanan.</div>
    <a class="wa" id="wa" target="_blank" rel="noopener" aria-disabled="true"></a></div>`;
    buildWA()
}
function buildWA() {
    const keep = items().filter(i => i.p.tersedia), nama = $("nama").value.trim(), tot = keep.reduce((s, i) => s + i.q * i.p.harga, 0);
    const sh = ship === "Lainnya" ? ($("other").value.trim() || "Lainnya") : ship, cn = $("cat2").value.trim();
    const msg = "Halo Fanny Frozen Food, saya mau pesan:\n\n" + keep.map((i, k) => `${k + 1}. ${i.p.nama} x${i.q} = ${rp(i.p.harga * i.q)}`).join("\n") +
        `\n\nTotal: ${rp(tot)}\n(Harga final dikonfirmasi admin, belum termasuk ongkir)\n\nNama: ${nama}\nPengiriman: ${sh}` + (cn ? `\nCatatan: ${cn}` : "");
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, long = url.length > 2000, ok = nama && keep.length && !long, a = $("wa");
    $("long").hidden = !long; a.setAttribute("aria-disabled", !ok);
    const label = !keep.length ? "Tidak ada barang tersedia" : long ? "Pesanan terlalu panjang" : "Isi nama dulu untuk lanjut";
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
    else if (d.ship) { ship = d.ship; renderCart() }
});
document.addEventListener("input", e => {
    const t = e.target, d = t.dataset;
    if (t.id === "q") renderGrid();
    else if (["nama", "other", "cat2"].includes(t.id)) buildWA();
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