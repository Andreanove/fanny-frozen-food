const WA = "6281234567890", MAX = 99, CATS = ["Bakso", "Nugget", "Sosis", "Dimsum"], ICON = { Semua: "🧊", Bakso: "🍢", Nugget: "🍗", Sosis: "🌭", Dimsum: "🥟" };
const SEED = [
    { id: 1, n: "Bakso Sapi 500g", c: "Bakso", p: 38000, a: true }, { id: 2, n: "Bakso Ayam 500g", c: "Bakso", p: 32000, a: true },
    { id: 3, n: "Bakso Urat Isi 20", c: "Bakso", p: 45000, a: true }, { id: 4, n: "Nugget Ayam 500g", c: "Nugget", p: 36000, a: true },
    { id: 5, n: "Nugget Stik 500g", c: "Nugget", p: 34000, a: false }, { id: 6, n: "Sosis Sapi Isi 10", c: "Sosis", p: 28000, a: true },
    { id: 7, n: "Sosis Ayam Jumbo", c: "Sosis", p: 31000, a: true }, { id: 8, n: "Dimsum Ayam Isi 10", c: "Dimsum", p: 30000, a: true },
    { id: 9, n: "Dimsum Udang Isi 10", c: "Dimsum", p: 42000, a: true }];
const clone = o => JSON.parse(JSON.stringify(o));
let draft = clone(SEED), pub = clone(SEED), changes = 0, nextId = 100, newImg = "", cat = "Semua", cart = {}, ship = "Diantar";
try { cart = JSON.parse(localStorage.getItem("fff_cart") || "{}") || {} } catch (e) { cart = {} }
const $ = id => document.getElementById(id);
const rp = n => "Rp" + Number(n).toLocaleString("id-ID");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const save = () => { try { localStorage.setItem("fff_cart", JSON.stringify(cart)) } catch (e) { } };
const toast = m => { const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2000) };
const find = id => pub.find(p => p.id == id && !p.x);
const items = () => Object.entries(cart).map(([id, q]) => ({ p: find(id), q, id })).filter(i => i.p);
const thumb = p => p.img ? `<img src="${p.img}" alt="">` : ICON[p.c] || "🧊";

function ctl(p) {
    const q = cart[p.id] || 0;
    if (!p.a) return "";
    return q ? `<div class="qty"><button data-dec="${p.id}" aria-label="Kurangi">−</button><span>${q}</span><button data-inc="${p.id}" aria-label="Tambah">+</button></div>`
        : `<button class="add" data-add="${p.id}" aria-label="Tambah ${esc(p.n)}">+<i>Tambah</i></button>`
}
function renderChips() {
    const n = c => pub.filter(p => !p.x && (c === "Semua" || p.c === c)).length;
    $("chips").innerHTML = ["Semua", ...CATS].map(c => `<button class="chip" data-cat="${c}" aria-pressed="${c === cat}"><span>${ICON[c]}</span>${c}<em>${n(c)}</em></button>`).join("")
}
function renderGrid() {
    const q = $("q").value.trim().toLowerCase();
    const list = pub.filter(p => !p.x && (cat === "Semua" || p.c === cat) && p.n.toLowerCase().includes(q));
    $("secT").textContent = cat === "Semua" ? "Semua barang" : cat; $("secN").textContent = list.length + " barang";
    $("grid").innerHTML = list.length ? list.map(p => `<article class="card ${p.a ? "" : "off"}"><div class="info"><small>${p.c}</small><h3>${esc(p.n)}</h3><span class="price">${rp(p.p)}</span>${p.a ? "" : '<span class="soldout">Sedang habis</span>'}</div>
    <div class="pic t-${p.c}">${p.img ? `<img src="${p.img}" alt="${esc(p.n)}">` : `<span class="emo">${ICON[p.c] || "🧊"}</span>`}<span class="ctl" data-ctl="${p.id}">${ctl(p)}</span></div></article>`).join("")
        : `<div class="empty">Barang tidak ditemukan. Coba kata lain, atau pilih kategori Semua.</div>`
}
function syncCtl() { document.querySelectorAll("[data-ctl]").forEach(el => { const p = find(el.dataset.ctl); if (p) el.innerHTML = ctl(p) }) }
function renderFloat() {
    const its = items().filter(i => i.p.a), n = its.reduce((s, i) => s + i.q, 0), tot = its.reduce((s, i) => s + i.q * i.p.p, 0);
    $("cnt").textContent = n; $("float").hidden = !n; $("fTxt").textContent = `Lihat keranjang · ${n} barang`; $("fTot").textContent = rp(tot)
}
function renderCart() {
    renderFloat();
    const its = items();
    if (!its.length) { $("clist").innerHTML = `<div class="empty" style="padding:30px 0">Keranjang masih kosong. Pilih barang dari katalog dulu.</div>`; $("cfoot").innerHTML = ""; return }
    $("clist").innerHTML = its.map(({ p, q, id }) => `<div class="row ${p.a ? "" : "off"}"><div class="em t-${p.c}">${thumb(p)}</div>
    <div class="t"><b>${esc(p.n)}</b><small>${p.a ? rp(p.p) + " per item" : "Sedang habis, tidak ikut dipesan"}</small><button class="rm" data-del="${id}">Hapus</button></div>
    <div class="qty"><button data-dec="${id}" aria-label="Kurangi">−</button><span>${q}</span><button data-inc="${id}" aria-label="Tambah">+</button></div></div>`).join("");
    const keep = its.filter(i => i.p.a), tot = keep.reduce((s, i) => s + i.q * i.p.p, 0);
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
    const keep = items().filter(i => i.p.a), nama = $("nama").value.trim(), tot = keep.reduce((s, i) => s + i.q * i.p.p, 0);
    const sh = ship === "Lainnya" ? ($("other").value.trim() || "Lainnya") : ship, cn = $("cat2").value.trim();
    const msg = "Halo Fanny Frozen Food, saya mau pesan:\n\n" + keep.map((i, k) => `${k + 1}. ${i.p.n} x${i.q} = ${rp(i.p.p * i.q)}`).join("\n") +
        `\n\nTotal: ${rp(tot)}\n(Harga final dikonfirmasi admin, belum termasuk ongkir)\n\nNama: ${nama}\nPengiriman: ${sh}` + (cn ? `\nCatatan: ${cn}` : "");
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, long = url.length > 2000, ok = nama && keep.length && !long, a = $("wa");
    $("long").hidden = !long; a.setAttribute("aria-disabled", !ok);
    a.textContent = ok ? "Kirim pesanan lewat WhatsApp" : !keep.length ? "Tidak ada barang tersedia" : long ? "Pesanan terlalu panjang" : "Isi nama dulu untuk lanjut";
    ok ? a.href = url : a.removeAttribute("href")
}
function setQty(id, q) { q <= 0 ? delete cart[id] : cart[id] = Math.min(q, MAX); save(); syncCtl(); renderCart() }
const panel = on => { $("panel").classList.toggle("on", on); $("scrim").classList.toggle("on", on) };

function renderAdmin() {
    $("nCat").innerHTML = CATS.map(c => `<option>${c}</option>`).join("");
    const rows = draft.filter(p => !p.x);
    $("alist").innerHTML = rows.map(p => `<div class="arow"><div class="em t-${p.c}">${thumb(p)}</div>
    <div><b>${esc(p.n)}</b><div style="color:var(--mute);font-size:.88rem">${p.c}</div></div>
    <div class="actl"><input type="number" min="0" step="500" value="${p.p}" data-price="${p.id}" aria-label="Harga ${esc(p.n)}">
    <label class="sw"><input type="checkbox" data-avail="${p.id}" ${p.a ? "checked" : ""}>${p.a ? "Tersedia" : "Habis"}</label>
    <button class="btn ghost" data-arch="${p.id}">Sembunyikan</button></div></div>`).join("") || `<div class="empty">Belum ada barang. Tambahkan barang pertama di atas.</div>`;
    $("pub").hidden = !changes; $("pubTxt").textContent = `${changes} perubahan belum dipublikasikan`
}
const dirty = () => { changes++; renderAdmin() };
function loadFile(f) {
    if (!f || !f.type.startsWith("image/")) return toast("File harus berupa gambar");
    const r = new FileReader(); r.onload = () => { newImg = r.result; $("drop").innerHTML = `<img src="${newImg}" alt="Pratinjau">${esc(f.name)}` }; r.readAsDataURL(f)
}

document.addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return; const d = t.dataset;
    if (d.cat) { cat = d.cat; renderChips(); renderGrid() }
    else if (d.add) { cart[d.add] = 1; save(); syncCtl(); renderCart() }
    else if (d.inc) setQty(d.inc, (cart[d.inc] || 0) + 1);
    else if (d.dec) setQty(d.dec, (cart[d.dec] || 0) - 1);
    else if (d.del) setQty(d.del, 0);
    else if (d.ship) { ship = d.ship; renderCart() }
    else if (d.arch) { draft.find(p => p.id == d.arch).x = true; dirty() }
});
document.addEventListener("input", e => {
    const t = e.target, d = t.dataset;
    if (t.id === "q") renderGrid();
    else if (["nama", "other", "cat2"].includes(t.id)) buildWA();
    else if (d.price !== undefined) { draft.find(p => p.id == d.price).p = Math.max(0, +t.value || 0); changes++; $("pub").hidden = false; $("pubTxt").textContent = `${changes} perubahan belum dipublikasikan` }
});
document.addEventListener("change", e => {
    const t = e.target, d = t.dataset;
    if (d.avail) { draft.find(p => p.id == d.avail).a = t.checked; dirty() } else if (t.id === "file") loadFile(t.files[0])
});
$("openCart").onclick = $("floatBtn").onclick = () => panel(true);
$("closeCart").onclick = $("scrim").onclick = () => panel(false);
$("tabAdmin").onclick = () => {
    const toAdmin = $("admin").hidden;
    $("buyer").hidden = toAdmin; $("admin").hidden = !toAdmin; $("hero").hidden = toAdmin;
    $("tabAdmin").setAttribute("aria-pressed", toAdmin); $("tabAdmin").textContent = toAdmin ? "Kembali ke katalog" : "Simulasi admin";
    if (toAdmin) renderAdmin(); else { renderChips(); renderGrid(); renderCart() } window.scrollTo(0, 0)
};
const dz = $("drop"); dz.onclick = () => $("file").click();
dz.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("file").click() } };
["dragenter", "dragover"].forEach(v => dz.addEventListener(v, e => { e.preventDefault(); dz.classList.add("over") }));
["dragleave", "drop"].forEach(v => dz.addEventListener(v, e => { e.preventDefault(); dz.classList.remove("over") }));
dz.addEventListener("drop", e => loadFile(e.dataTransfer.files[0]));
$("add2").onclick = () => {
    const n = $("nName").value.trim(), p = +$("nPrice").value;
    if (!n || !(p > 0)) return toast("Isi nama dan harga dulu");
    draft.push({ id: nextId++, n, c: $("nCat").value, p, img: newImg, a: true });
    $("nName").value = ""; $("nPrice").value = ""; newImg = ""; dz.textContent = "Seret foto ke sini atau klik untuk memilih"; dirty(); toast("Barang disimpan")
};
$("publish").onclick = () => { pub = clone(draft); changes = 0; renderAdmin(); toast("Dipublikasikan. Katalog pembeli diperbarui") };
renderChips(); renderGrid(); renderCart();