let products = [];
let selectedCategory = "Semua";
const $ = id => document.getElementById(id);
const rp = n => "Rp" + Number(n).toLocaleString("id-ID");

async function fetchProducts() {
    try {
        const response = await fetch("/api/products");
        if (response.status === 401) {
            $("loginView").hidden = false;
            $("adminApp").hidden = true;
            return false;
        }
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            const message = errData.error || `HTTP error! status: ${response.status}`;
            throw new Error(message);
        }
        products = await response.json();
        $("loginView").hidden = true;
        $("adminApp").hidden = false;
        render();
        return true;
    } catch (err) {
        console.error("Gagal mengambil data produk:", err);
        $("loginView").hidden = true;
        $("adminApp").hidden = false;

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
        return false;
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
        const catBadge = document.createElement("span");
        catBadge.className = "cat-badge";
        catBadge.textContent = item.kategori;
        tdCat.appendChild(catBadge);

        // Kolom 3: Harga
        const tdPrice = document.createElement("td");
        tdPrice.className = "price-cell";
        tdPrice.textContent = rp(item.harga);

        // Kolom 4: Stok
        const tdStock = document.createElement("td");
        const stockPill = document.createElement("span");
        stockPill.className = `stock-pill ${isReady ? "ready" : "empty"}`;
        stockPill.textContent = isReady ? "Tersedia" : "Habis";
        tdStock.appendChild(stockPill);

        // Kolom 5: Aksi (Edit & Arsipkan / Pulihkan)
        const tdAction = document.createElement("td");
        tdAction.style.textAlign = "right";

        const btnEdit = document.createElement("button");
        btnEdit.type = "button";
        btnEdit.className = "btn-sm";
        btnEdit.dataset.action = "edit";
        btnEdit.dataset.id = item.id;
        btnEdit.textContent = "Edit";

        const btnToggleArchive = document.createElement("button");
        btnToggleArchive.type = "button";
        btnToggleArchive.dataset.id = item.id;

        if (item.diarsipkan) {
            btnToggleArchive.className = "btn-sm";
            btnToggleArchive.dataset.action = "restore";
            btnToggleArchive.textContent = "Pulihkan";
        } else {
            btnToggleArchive.className = "btn-sm danger";
            btnToggleArchive.dataset.action = "archive";
            btnToggleArchive.textContent = "Arsipkan";
        }

        const actionsWrap = document.createElement("div");
        actionsWrap.className = "row-actions";
        actionsWrap.append(btnEdit, btnToggleArchive);
        tdAction.appendChild(actionsWrap);


        // Gabungkan semua kolom ke dalam <tr>
        tr.append(tdName, tdCat, tdPrice, tdStock, tdAction);
        fragment.appendChild(tr);
    });

    tbody.appendChild(fragment);
}


function renderCategoryChips(list) {
    const container = $("chips");
    if (!container) return;

    const fragment = document.createDocumentFragment();
    const options = ["Semua", ...new Set(list.map((item) => item.kategori))];

    options.forEach((cat) => {
        const count =
            cat === "Semua"
                ? list.length
                : list.filter((item) => item.kategori === cat).length;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip";
        btn.dataset.category = cat;
        btn.setAttribute("aria-pressed", selectedCategory === cat ? "true" : "false");

        const label = document.createTextNode(`${cat} `);
        const em = document.createElement("em");
        em.textContent = count;

        btn.append(label, em);
        fragment.appendChild(btn);
    });

    container.replaceChildren(fragment);
}

function updateStatusCounts(activeProducts, archivedProducts) {
    if ($("cntAll")) $("cntAll").textContent = activeProducts.length;
    if ($("cntReady")) {
        $("cntReady").textContent = activeProducts.filter((item) => item.tersedia).length;
    }
    if ($("cntEmpty")) {
        $("cntEmpty").textContent = activeProducts.filter((item) => !item.tersedia).length;
    }
    if ($("cntArchived")) $("cntArchived").textContent = archivedProducts.length;
}

function render() {
    // 1. Produk aktif dan arsip dihitung untuk statistik & badge sidebar
    const activeProducts = products.filter((item) => !item.diarsipkan);
    const archivedProducts = products.filter((item) => item.diarsipkan);
    updateStatusCounts(activeProducts, archivedProducts);

    // 2. Tentukan sumber daftar utama berdasarkan selectedStatus
    const baseProducts =
        selectedStatus === "archived" ? archivedProducts : activeProducts;

    // 3. Saring berdasarkan sub-status jika bukan "archived"
    const statusFiltered = baseProducts.filter((item) => {
        if (selectedStatus === "ready") return item.tersedia;
        if (selectedStatus === "empty") return !item.tersedia;
        return true; // Untuk "all" maupun "archived"
    });

    // 4. Perbarui chip kategori dari hasil filter status & saring kategori terpilih
    renderCategoryChips(statusFiltered);
    const categoryFiltered =
        selectedCategory === "Semua"
            ? statusFiltered
            : statusFiltered.filter((item) => item.kategori === selectedCategory);

    // 5. Saring berdasarkan kata kunci pencarian (#q)
    const keyword = document.getElementById("q").value.trim().toLowerCase();
    const visibleProducts = categoryFiltered.filter(
        (item) =>
            item.nama.toLowerCase().includes(keyword) ||
            item.kategori.toLowerCase().includes(keyword)
    );

    const titleEl = $("secT");
    if (titleEl) {
        if (selectedStatus === "archived") {
            titleEl.textContent = "Daftar Arsip";
        } else if (selectedCategory !== "Semua") {
            titleEl.textContent = selectedCategory;
        } else {
            titleEl.textContent = "Daftar Katalog";
        }
    }

    renderStats(activeProducts);
    renderTable(visibleProducts);
}

// Menangani klik tombol Edit, Arsipkan & Pulihkan di dalam #adminList
document.getElementById("adminList").addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const id = btn.dataset.id;
    const action = btn.dataset.action;

    if (action === "edit") {
        const target = products.find((item) => String(item.id) === String(id));
        if (!target) return;

        $("prodId").value = target.id;
        $("formTitle").textContent = "Edit Barang";
        $("prodName").value = target.nama;
        $("prodCat").value = target.kategori;
        $("prodPrice").value = target.harga;
        $("prodImg").value = target.foto || "";
        $("prodStock").value = target.tersedia ? "ready" : "empty";

        setBaseFieldsDisabled(true);
        togglePanel(true);
    } else if (action === "archive" || action === "restore") {
        const target = products.find((item) => String(item.id) === String(id));
        if (!target) return;

        const isArchiving = action === "archive";
        btn.disabled = true;

        try {
            const response = await fetch(`/api/products/${encodeURIComponent(id)}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ diarsipkan: isArchiving }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                showToast(
                    data.error || `Gagal ${isArchiving ? "mengarsipkan" : "memulihkan"} produk.`
                );
                return;
            }

            // Sinkronkan item di array lokal `products` dan perbarui tampilan
            Object.assign(target, data);
            render();
            checkGitStatus();
            showToast(
                `"${target.nama}" berhasil ${isArchiving ? "diarsipkan" : "dipulihkan"}.`
            );
        } catch (err) {
            console.error("Gagal menghubungi server:", err);
            showToast("Tidak dapat terhubung ke server.");
        } finally {
            btn.disabled = false;
        }
    }
});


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
        checkGitStatus();
        e.target.reset();
        $("prodId").value = "";
        togglePanel(false);
    } catch (err) {
        console.error("Gagal menghubungi server:", err);
        showToast("Tidak dapat terhubung ke server.");
    }
});

// 1. State status terpilih (nilai awal "all")
let selectedStatus = "all";
const statusButtons = document.querySelectorAll("[data-status]");

// Set kondisi awal: tombol "all" bernilai "true", sisanya "false"
statusButtons.forEach((btn) => {
    btn.setAttribute("aria-pressed", btn.dataset.status === "all" ? "true" : "false");
});

// Handler klik chip kategori di sidebar
$("chips").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-category]");
    if (!btn) return;
    selectedCategory = btn.dataset.category;
    render();
});

// Handler klik tombol filter status
statusButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        selectedStatus = btn.dataset.status;

        // Set aria-pressed="true" hanya pada tombol yang diklik, dan "false" pada lainnya
        statusButtons.forEach((b) => {
            b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });

        render();
    });
});

$("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const message = $("loginMessage");
    const submitButton = $("loginSubmit");
    message.hidden = true;
    submitButton.disabled = true;

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ password: $("adminPassword").value }),
        });

        if (!response.ok) {
            message.textContent =
                response.status === 401
                    ? "Password admin salah."
                    : `Login gagal (HTTP ${response.status}).`;
            message.hidden = false;
            return;
        }

        $("adminPassword").value = "";
        const authenticated = await fetchProducts();
        if (authenticated) {
            await checkGitStatus();
        } else if (!$("loginView").hidden) {
            message.textContent = "Sesi login tidak diterima. Coba masuk kembali.";
            message.hidden = false;
        }
    } catch (err) {
        console.error("Gagal menghubungi server saat login:", err);
        message.textContent = "Tidak dapat terhubung ke server.";
        message.hidden = false;
    } finally {
        submitButton.disabled = false;
    }
});

async function checkGitStatus() {
    const banner = $("gitBanner");
    if (!banner) return;

    try {
    const response = await fetch("/api/git-status");
    if (!response.ok) {
    banner.hidden = true;
    return;
    }

    const data = await response.json();
    banner.hidden = !data.has_changes;
    } catch {
    banner.hidden = true;
    }
}

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.scrollTo(0, 0);

fetchProducts().then((authenticated) => {
    if (authenticated) checkGitStatus();
});
