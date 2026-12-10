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
document.getElementById("adminList").addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const id = btn.dataset.id;
    const action = btn.dataset.action;

    if (action === "edit") {
        // Panggil fungsi buka form edit berdasarkan id
        const target = products.find((item) => String(item.id) === String(id));
        if (!target) return;

        $("prodId").value = target.id;
        $("prodName").value = target.nama;
        $("prodCat").value = target.kategori;
        $("prodPrice").value = target.harga;
        $("prodImg").value = target.foto;
        $("prodStock").value = target.tersedia ? "ready" : "empty";
        $("formTitle").textContent = "Edit Barang";
        setBaseFieldsDisabled(true);
        togglePanel(true);  
    } else if (action === "archive") {
        const target = products.find((item) => String(item.id) === String(id));
        if (!target) return;

        // Cegah klik ganda selama request berlangsung
        btn.disabled = true;

        try {
            const response = await fetch(`/api/products/${encodeURIComponent(id)}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ diarsipkan: true }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                showToast(data.error || "Gagal mengarsipkan produk.");
                return;
            }

            // Sinkronkan state lokal dengan data terbaru dari server
            Object.assign(target, data);
            render();
            showToast(`"${target.nama}" berhasil diarsipkan.`);
        } catch (err) {
            console.error("Gagal menghubungi server:", err);
            showToast("Tidak dapat terhubung ke server.");
        } finally {
            btn.disabled = false;
        }
    }
});

fetchProducts();

$("q").addEventListener("input", render);

const togglePanel = buka => {
    $("panel").classList.toggle("on", buka);
    $("scrim").classList.toggle("on", buka);
};
const setBaseFieldsDisabled = (disabled) => {
    $("prodName").disabled = disabled;
    $("prodCat").disabled = disabled;
    $("prodImg").disabled = disabled;
};
$("scrim").addEventListener("click", () => togglePanel(false));   
$("btnCancel").addEventListener("click", () => togglePanel(false));
$("closePanel").addEventListener("click", () => togglePanel(false));
$("btnAdd").addEventListener("click", () => {
    $("productForm").reset();
    $("prodId").value = "";
    $("formTitle").textContent = "Tambah Barang";
    setBaseFieldsDisabled(false);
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
// Menangani submit form tambah & edit barang
$("productForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = $("prodId").value.trim();
    const isEdit = id !== "";

    // Susun endpoint, method, dan payload sesuai mode
    const url = isEdit ? `/api/products/${encodeURIComponent(id)}` : "/api/products";
    const method = isEdit ? "PATCH" : "POST";

    const payload = isEdit
        ? {
              // Mode Edit (PATCH): kirim hanya field yang didukung UpdateProduct
            harga: Number($("prodPrice").value),
            tersedia: $("prodStock").value === "ready",
        }
        : {
              // Mode Tambah (POST): kirim seluruh field untuk NewProduct
            nama: $("prodName").value.trim(),
            kategori: $("prodCat").value,
            harga: Number($("prodPrice").value),
            foto: $("prodImg").value.trim(),
            tersedia: $("prodStock").value === "ready",
        };

    try {
        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            showToast(data.error || "Gagal menyimpan produk");
            return;
        }

        if (isEdit) {
            // Perbarui item yang sudah ada di array lokal `products`
            const target = products.find((item) => String(item.id) === String(id));
            if (target) {
                Object.assign(target, data);
            }
            showToast(`"${data.nama}" berhasil diperbarui!`);
        } else {
            // Tambahkan produk baru ke array lokal `products`
            products.push(data);
            showToast(`"${data.nama}" berhasil ditambahkan!`);
        }

        render();
        e.target.reset();
        $("prodId").value = "";
        togglePanel(false);
    } catch (err) {
        console.error("Gagal menghubungi server:", err);
        showToast("Tidak dapat terhubung ke server.");
    }
});
