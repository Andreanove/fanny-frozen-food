mod products;
use std::path::Path;

fn main() {
    let path = Path::new("../products.json");

    // Contoh pemanggilan fungsi yang mengembalikan Result<Vec<Product>, Error>
    match products::load_products(path) {
        Ok(items) => {
            println!("Berhasil memuat {} barang dari products.json", items.len());    
            if let Err(e) = products::save_products(path, &items) {
                eprintln!("Gagal menyimpan products.json: {e}");
            }
        }
        Err(e) => {
            eprintln!("Gagal memuat produk: {e}");
        }
    }
}
