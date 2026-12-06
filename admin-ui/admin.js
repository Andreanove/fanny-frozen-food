let products = [];
const $ = id => document.getElementById(id);
const rp = n => "Rp" + Number(n).toLocaleString("id-ID");

async function fetchProducts() {
    const response = await fetch("../products.json");
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    products = await response.json();
render();
}

function renderStats(list) {
const total = list.length;
const ready = list.filter((item) => item.tersedia).length;
const empty = total - ready;
const category = new Set(list.map((item) => item.kategori)).size;

document.getElementById("statTotal").textContent = total;
document.getElementById("statReady").textContent = ready;
document.getElementById("statEmpty").textContent = empty;
document.getElementById("statCat").textContent = category;    
}

function renderTable(filteredProducts) {
const tbody = document.getElementById("adminList");
const countEl = document.getElementById("secN");

// 1. Update jumlah item yang tampil
countEl.textContent = `${filteredProducts.length} item`;

if (filteredProducts.length === 0) {
    tbody.innerHTML = `
    <tr>
        <td colspan="5" style="text-align: center; padding: 24px; opacity: 0.6;">
        Tidak ada barang ditemukan.
        </td>
    </tr>
    `;
    return;
}

  // 3. Buat <tr> berisi 5 <td> sesuai <thead>
tbody.innerHTML = filteredProducts
    .map((item) => {
    const isReady = item.tersedia;

    return `
        <tr data-id="${item.id}">
        <!-- Kolom 1: Barang -->
        <td>
            <strong>${item.nama}</strong>
        </td>

        <!-- Kolom 2: Kategori -->
        <td>${item.kategori}</td>

        <!-- Kolom 3: Harga -->
        <td>${rp(item.harga)}</td>

        <!-- Kolom 4: Stok -->
        <td>
            <span class="stock-pill ${isReady ? "ready" : "empty"}">
            ${isReady ? "Tersedia" : "Habis"}
            </span>
        </td>

        <!-- Kolom 5: Aksi (Edit & Arsipkan) -->
        <td style="text-align: right;">
            <button type="button" class="btn-sm" data-action="edit" data-id="${item.id}">
            Edit
            </button>
            <button type="button" class="btn-sm danger" data-action="archive" data-id="${item.id}">
            Arsipkan
            </button>
        </td>
        </tr>
    `;
    })
    .join("");
}

    function render() {
  // Ambil data yang sedang aktif (belum diarsipkan)
const activeProducts = products.filter((item) => !item.diarsipkan);

  // Filter berdasarkan kata kunci pencarian (jika ada)
const keyword = document.getElementById("q").value.trim().toLowerCase();
const visibleProducts = activeProducts.filter(
    (item) =>
    item.nama.toLowerCase().includes(keyword) ||
item.kategori.toLowerCase().includes(keyword)
);

  // Jalankan render komponen
renderStats(activeProducts);
renderTable(visibleProducts);
}

// Menangani klik tombol Edit & Arsipkan di dalam #adminList
document.getElementById("adminList").addEventListener("click", (e) => {
const btn = e.target.closest("button[data-action]");
if (!btn) return;

const id = btn.dataset.id;
const action = btn.dataset.action;

if (action === "edit") {
    // Panggil fungsi buka form edit berdasarkan id
    console.log("edit", id);
} else if (action === "archive") {
    // Tandai barang sebagai arsip lalu render ulang
    const target = products.find((item) => String(item.id) === String(id));
    if (target) {
target.diarsipkan = true;
render();
    }
}
});
fetchProducts();

$("q").addEventListener("input", render);

const togglePanel = buka => {
    $("panel").classList.toggle("on", buka);
    $("scrim").classList.toggle("on", buka);
};
$("scrim").addEventListener("click", () => togglePanel(false));   
$("btnCancel").addEventListener("click", () => togglePanel(false));
$("closePanel").addEventListener("click", () => togglePanel(false));
$("btnAdd").addEventListener("click", () => togglePanel(true));
