let products = [];
const $ = id => document.getElementById(id);
const rp = n => "Rp" + Number(n).toLocaleString("id-ID");

async function fetchProducts() {
    try {
        const response = await fetch("/api/products");
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            const message = errData.error || `HTTP error! status: ${response.status}`;
            throw new Error(message);
        }
        products = await response.json();
        render();
    } catch (err) {
        console.error("Gagal mengambil data produk:", err);

        const tbody = document.getElementById("adminList");
        tbody.replaceChildren();

        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 5;
        td.style.textAlign = "center";
        td.style.padding = "24px";
        td.style.color = "#e11d48";
        td.textContent = `Gagal memuat data produk: ${err.message}`;

        tr.appendChild(td);
        tbody.appendChild(tr);
    }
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

    // Kosongkan isi tbody dengan aman
    tbody.replaceChildren();

    // 2. Jika data kosong
    if (filteredProducts.length === 0) {
        const emptyRow = document.createElement("tr");
        const emptyCell = document.createElement("td");
        emptyCell.colSpan = 5;
        emptyCell.style.textAlign = "center";
        emptyCell.style.padding = "24px";
        emptyCell.style.opacity = "0.6";
        emptyCell.textContent = "Tidak ada barang ditemukan.";
        emptyRow.appendChild(emptyCell);
        tbody.appendChild(emptyRow);
        return;
    }

    // 3. Bangun baris tabel secara aman tanpa innerHTML untuk data user
    const fragment = document.createDocumentFragment();

    filteredProducts.forEach((item) => {
        const isReady = item.tersedia;
        const tr = document.createElement("tr");
        tr.dataset.id = item.id;

        // Kolom 1: Barang (aman dari XSS via textContent)
        const tdName = document.createElement("td");
        const strongName = document.createElement("strong");
        strongName.textContent = item.nama;
        tdName.appendChild(strongName);

        // Kolom 2: Kategori (aman dari XSS via textContent)
        const tdCat = document.createElement("td");
        tdCat.textContent = item.kategori;

        // Kolom 3: Harga
        const tdPrice = document.createElement("td");
        tdPrice.textContent = rp(item.harga);

        // Kolom 4: Stok
        const tdStock = document.createElement("td");
        const stockPill = document.createElement("span");
        stockPill.className = `stock-pill ${isReady ? "ready" : "empty"}`;
        stockPill.textContent = isReady ? "Tersedia" : "Habis";
        tdStock.appendChild(stockPill);

        // Kolom 5: Aksi (Edit & Arsipkan)
        const tdAction = document.createElement("td");
        tdAction.style.textAlign = "right";

        const btnEdit = document.createElement("button");
        btnEdit.type = "button";
        btnEdit.className = "btn-sm";
        btnEdit.dataset.action = "edit";
        btnEdit.dataset.id = item.id;
        btnEdit.textContent = "Edit";

        const btnArchive = document.createElement("button");
        btnArchive.type = "button";
        btnArchive.className = "btn-sm danger";
        btnArchive.dataset.action = "archive";
        btnArchive.dataset.id = item.id;
        btnArchive.textContent = "Arsipkan";

        tdAction.append(btnEdit, " ", btnArchive);

        // Gabungkan semua kolom ke dalam <tr>
        tr.append(tdName, tdCat, tdPrice, tdStock, tdAction);
        fragment.appendChild(tr);
    });

    tbody.appendChild(fragment);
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
$("btnAdd").addEventListener("click", () => {
    $("productForm").reset();
    $("prodId").value = "";
    $("formTitle").textContent = "Tambah Barang";
    togglePanel(true);
});

let toastTimer;
function showToast(message) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("on"); 
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove("on");
    }, 3000);
}


// Menangani submit form tambah barang
$("productForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    // 1. Susun payload persis seperti struct `NewProduct` di Rust
    const payload = {
        nama: $("prodName").value.trim(),
        kategori: $("prodCat").value,
        harga: Number($("prodPrice").value),
        foto: $("prodImg").value.trim(),
        tersedia: $("prodStock").value === "ready", // "ready" -> true, "empty" -> false
    };

    try {
        // 2. Kirim request POST ke backend Axum
        const response = await fetch("/api/products", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        const data = await response.json();

        // 3. Tangani error validasi (400) atau error server (500) dari Rust
        if (!response.ok) {
            showToast(data.error || "Gagal menyimpan produk");
            return;
        }

        // 4. Sukses (201 Created): tambahkan produk baru (lengkap dengan ID dari server)
        products.push(data);
        render();
        e.target.reset();
        togglePanel(false);
        showToast(`"${data.nama}" berhasil ditambahkan!`);

    } catch (err) {
        console.error("Gagal menghubungi server:", err);
        showToast("Tidak dapat terhubung ke server.");
    }
});