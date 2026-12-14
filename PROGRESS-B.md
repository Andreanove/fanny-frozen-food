# PROGRESS-B.md — Roadmap & Pelacak Belajar Orang B (`Fanny Frozen Food`)

> File ini adalah **peta milestone sekaligus memori progres belajar Rust dari 0** khusus **Orang B** pada proyek **Fanny Frozen Food**.
>
> **Aturan untuk AI Mentor:** Baca file ini di awal setiap sesi. Kerjakan **hanya 1 langkah mikro** pada satu waktu. Mulai `V.1`, langkah baru dianggap selesai jika lolos **Done Check** dan **`cargo clippy --all-targets --all-features -- -D warnings`**.

---

## Status Saat Ini
- **Versi aktif:** V.3 — Utilitas Pengalaman Admin (Selesai)
- **Langkah aktif:** Seluruh milestone Orang B (`0.9B`–`3.2B`) telah selesai
- **Target berikutnya:** Kembalikan `products.json` sisa tes, lalu commit di branch `feat/orang-b-admin-utilities` untuk digabungkan dengan pekerjaan Orang A.

## Pelacak Konsep Rust (Orang B)
| Konsep | Status | Catatan Pemahaman |
| :--- | :--- | :--- |
| Cargo (`new`, `check`, `run`, `test`, `clippy`) | Lancar (`test` di `1.2B`) | Paham `Cargo.toml` (edition 2024), `main()`, `println!`, dan alur kompilasi Cargo |
| `struct`, `String` vs `&str`, `PathBuf` | Dasar dipakai (`1.2B`) | Model produk dan path file |
| Serialisasi JSON (`serde`, `serde_json`) | Dasar dipakai (`1.2B`) | Baca/tulis `Vec<Product>` |
| Error Handling (`Result`, `Option`, `match`, `?`) | Dasar dipakai (`1.2B`, `1.4B`, `1.5B`) | Propagasi error file dan respons HTTP; `Option` untuk field PATCH opsional |
| Ownership & Borrowing (`&T`, `&mut T`) | Dasar dipakai (`1.2B`, `1.4B`, `1.5B`) | Referensi path/state dan mutasi produk melalui `iter_mut()` |
| Dasar Handler Axum (`Json`, `Path`, `StatusCode`) | Dasar dipakai (`1.4B`, `1.5B`) | GET/POST/PATCH, payload JSON, validasi, dan status HTTP |
| `Vec`, Iterator (`.iter()`, `.find()`, `.filter()`, `.iter_mut()`) | Dasar dipakai (`1.4B`, `1.5B`) | Cari dan perbarui produk berdasarkan ID |
| Proses Sistem Dasar (`open` / `git status`) | Dasar dipakai (`3.2B`) | Membuka browser otomatis dengan `open::that` dan membaca `git status --porcelain` via `std::process::Command` + `spawn_blocking` |

---

## V.0 — Finishing Frontend (Bagian Orang B)
- [x] **0.9B Pemisahan Template Admin UI & File `products.json` Awal**
  - **Target:** Pindahkan HTML/CSS/JS khusus halaman admin dari `index.html` ke folder `admin-ui/` (`index.html`, `admin.css`, `admin.js`). Buat file `products.json` berisi 5–9 barang contoh menggunakan kontrak resmi (`id`, `nama`, `kategori`, `harga`, `foto`, `tersedia`, `diarsipkan`).
  - **Done Check:** Folder `admin-ui/` rapi terpisah dan `products.json` valid sesuai skema kontrak.

---

## V.1 — Belajar Rust dari 0 & CRUD Dasar Axum
- [x] **1.1B Setup Proyek Cargo & Alur Kerja Rust**
  - **Target:** Buat proyek Rust (`admin-app/`) dengan `cargo new`, pahami `Cargo.toml` (edition 2024), `src/main.rs`, `cargo check`, `cargo run`, dan `cargo clippy`.
  - **Konsep Rust:** Fungsi `main()`, makro `println!`, alur kompilasi Cargo.
  - **Done Check:** `cargo run` mencetak pesan awal aplikasi dan `cargo clippy --all-targets --all-features -- -D warnings` lolos tanpa warning.

- [x] **1.2B Model Data `Product` & Baca/Tulis `products.json`**
  - **Target:** Buat `struct Product` (7 field sesuai kontrak) dengan `serde` (`Serialize`, `Deserialize`), serta fungsi murni untuk membaca dan menyimpan `Vec<Product>` ke `products.json` tanpa `.unwrap()`.
  - **Konsep Rust:** `struct`, `String` vs `&str`, `Path`/`PathBuf`, `Result`, `?`, `serde_json`.
  - **Done Check:** Unit test (`cargo test`) berhasil membaca `products.json`, menambah 1 barang contoh, dan menyimpannya kembali + lolos `clippy -D warnings`.

- [x] **1.4B Fitur: Tampilkan Daftar & Tambah Barang (`GET` & `POST /api/products`)** *(dikerjakan setelah Orang A selesai `1.3A`)*
  - **Target:** Di modul `src/products.rs`, buat handler Axum untuk mengambil daftar barang (`GET`) dan menambah barang baru (`POST` dengan validasi nama tidak kosong, harga > 0, dan `id` unik), lalu sambungkan ke form di `admin-ui/admin.js`.
  - **Konsep Rust:** Handler Axum (`Json<T>`, `StatusCode`), validasi data.
  - **Done Check:** GET/POST terhubung ke form, validasi nama dan harga aktif, barang baru tersimpan dengan ID baru di `products.json`, serta `cargo check`, `cargo test`, dan `cargo clippy --all-targets --all-features -- -D warnings` lolos.

- [x] **1.5B Fitur: Edit Harga, Status Tersedia/Habis, & Arsipkan (`PATCH /api/products/:id`)**
  - **Target:** Buat handler untuk mengubah harga, toggle `tersedia`, dan toggle `diarsipkan` berdasarkan `id`. Kembalikan `404 Not Found` jika `id` tidak ditemukan.
  - **Konsep Rust:** `Option<T>`, `Iterator::find`, *mutable borrowing* (`&mut`).
  - **Done Check:** Perubahan dari daftar barang di browser tersimpan permanen ke `products.json` + lolos `clippy -D warnings`.

---

## V.2 — Fitur Pengelolaan Arsip
- [x] **2.3B Fitur: Tampilkan & Pulihkan Barang Tersembunyi (Arsip)**
  - **Target:** Tambahkan filter/tab di `admin-ui` agar admin bisa melihat daftar barang dengan `diarsipkan: true` dan memulihkannya kembali (`diarsipkan: false`) lewat 1 klik.
  - **Done Check:** Barang yang disembunyikan bisa dilihat di tab arsip dan dipulihkan kembali ke katalog aktif + lolos `clippy -D warnings`.

---

## V.3 — Utilitas Pengalaman Admin
- [x] **3.2B Fitur: Auto-Open Browser & Indikator Perubahan Git**
  - **Target:** Gunakan crate `open` agar saat aplikasi dijalankan, browser otomatis membuka `http://localhost:3000`. Buat endpoint `GET /api/git-status` sederhana (membaca output `git status --porcelain`) agar banner *"Ada perubahan belum dipublikasikan"* tampil akurat.
  - **Done Check:** Menjalankan aplikasi langsung membuka browser; banner muncul hanya saat `products.json` atau `images/` berubah + lolos `clippy -D warnings`.

---

## Catatan Sesi & Log Pemahaman (Orang B)
- **2026-12-05:** Inisialisasi `AGENTS.md` dan `PROGRESS-B.md`. Fokus berikutnya: `0.9B`.
- **2026-12-07:** Selesai `0.9B` — folder `admin-ui/` (`index.html`, `admin.css`, `admin.js`) terpisah rapi, field form sesuai kontrak `products.json`, dan 9 barang contoh tampil di browser. Fokus berikutnya: `1.1B`.
- **2026-12-07:** Selesai `1.1B` — instalasi toolchain Rust (`1.100.1`) + MSVC linker beres, proyek `admin-app/` berjalan dan lolos `cargo check`, `cargo run`, serta `clippy -D warnings`. Fokus berikutnya: `1.2B`.
- **2026-12-07:** Selesai 1.2B — struct Product (7 field sesuai kontrak), fungsi load_products & save_products memakai &Path dan operator ? tanpa .unwrap(), serta unit test baca-tambah-simpan JSON lolos cargo test dan clippy -D warnings. Fokus berikutnya: 1.4B.
- **2026-12-09:** Selesai `1.4B` — GET/POST `/api/products` tersambung ke form admin, validasi nama/harga aktif, dan produk "bakso warisan" dengan ID `10` terlihat di UI serta tersimpan di `products.json`. `node --check admin-ui/admin.js`, `cargo check`, `cargo test`, dan Clippy lolos. Fokus berikutnya: `1.5B`.
- **2026-12-10:** Selesai `1.5B` — PATCH produk terhubung ke UI untuk mengubah harga/stok dan mengarsipkan; persistensi dikonfirmasi setelah refresh. `node --check admin-ui/admin.js`, `cargo check`, `cargo test`, dan Clippy lolos. Fokus berikutnya: `2.3B`.
- **2026-12-10:** Selesai `2.3B` — tab arsip menampilkan produk `diarsipkan: true` dan tombol Pulihkan mengembalikannya ke katalog aktif; satu produk sengaja tetap diarsipkan. `node --check admin-ui/admin.js`, `cargo check`, `cargo test`, dan Clippy lolos. Fokus berikutnya: `3.2B`.
- **2026-12-14:** Selesai `3.2B` — `open::that` otomatis membuka browser, `GET /api/git-status` membaca `git status --porcelain` lewat `spawn_blocking` dan menyaring perubahan `products.json` / `images/`, serta banner *"Ada perubahan belum dipublikasikan"* tampil akurat di `admin-ui`. `node --check admin-ui/admin.js`, `cargo check`, `cargo test` (3/3), dan `clippy -D warnings` lolos. Seluruh roadmap Orang B selesai!