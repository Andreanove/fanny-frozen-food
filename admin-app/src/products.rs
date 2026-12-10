use crate::AppState;
use axum::{
    Json,
    extract::{Path as AxumPath, State},
    http::StatusCode,
};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::error::Error;
use std::fs;
use std::path::Path;
use std::sync::Arc;

#[derive(Serialize, Deserialize, Debug, Clone, PartialEq, Eq)]
pub struct Product {
    pub id: String,
    pub nama: String,
    pub kategori: String,
    pub harga: u64,
    pub foto: String,
    pub tersedia: bool,
    pub diarsipkan: bool,
}

#[derive(Deserialize, Debug)]
pub struct NewProduct {
    pub nama: String,
    pub kategori: String,
    pub harga: u64,
    pub foto: String,
    pub tersedia: bool,
}

#[derive(Deserialize, Debug)]
pub struct UpdateProduct {
    pub harga: Option<u64>,
    pub tersedia: Option<bool>,
    pub diarsipkan: Option<bool>,
}

pub fn load_products(path: &Path) -> Result<Vec<Product>, Box<dyn Error>> {
    if !path.exists() {
        return Ok(Vec::new());
    }

    let data = fs::read_to_string(path)?;
    let products: Vec<Product> = serde_json::from_str(&data)?;
    Ok(products)
}

pub fn save_products(path: &Path, products: &[Product]) -> Result<(), Box<dyn Error>> {
    let data = serde_json::to_string_pretty(products)?;
    fs::write(path, data)?;
    Ok(())
}

// Handler GET /api/products (tanpa unwrap)
pub async fn get_products_handler(
    State(state): State<Arc<AppState>>,
) -> Result<Json<Vec<Product>>, (StatusCode, Json<Value>)> {
    // Memanggil load_products dan mengubah Box<dyn Error> menjadi HTTP 500 JSON
    let products = load_products(&state.products_path).map_err(|err| {
        let error_message = format!("Gagal memuat produk: {}", err);
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "error": error_message })),
        )
    })?;
    Ok(Json(products))
}

// Handler POST /api/products
pub async fn create_product_handler(
    State(state): State<Arc<AppState>>,
    Json(new_product): Json<NewProduct>,
) -> Result<(StatusCode, Json<Product>), (StatusCode, Json<Value>)> {
    if new_product.nama.trim().is_empty() {
        return Err((
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Nama produk tidak boleh kosong" })),
        ));
    }

    if new_product.harga == 0 {
        return Err((
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Harga produk harus lebih besar dari 0" })),
        ));
    }

    let mut products = load_products(&state.products_path).map_err(|err| {
        let error_message = format!("Gagal memuat produk: {}", err);
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "error": error_message })),
        )
    })?;

    let next_id = products
        .iter()
        .filter_map(|p| p.id.parse::<u64>().ok())
        .max()
        .unwrap_or(0)
        + 1;

    let product = Product {
        id: next_id.to_string(),
        nama: new_product.nama,
        kategori: new_product.kategori,
        harga: new_product.harga,
        foto: new_product.foto,
        tersedia: new_product.tersedia,
        diarsipkan: false,
    };

    // Menambahkan produk baru ke daftar
    products.push(product.clone());

    // Menyimpan daftar produk yang diperbarui
    save_products(&state.products_path, &products).map_err(|err| {
        let error_message = format!("Gagal menyimpan produk: {}", err);
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "error": error_message })),
        )
    })?;

    Ok((StatusCode::CREATED, Json(product)))
}

// Handler update /api/products
pub async fn update_product_handler(
    AxumPath(id): AxumPath<String>,
    State(state): State<Arc<AppState>>,
    Json(update_product): Json<UpdateProduct>,
) -> Result<Json<Product>, (StatusCode, Json<Value>)> {
    let mut products = load_products(&state.products_path).map_err(|err| {
        let error_message = format!("Gagal memuat produk: {}", err);
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "error": error_message })),
        )
    })?;
    let product = products.iter_mut().find(|p| p.id == id).ok_or_else(|| {
        (
            StatusCode::NOT_FOUND,
            Json(json!({ "error": "Produk tidak ditemukan" })),
        )
    })?;

    if let Some(harga) = update_product.harga {
        product.harga = harga;
    }
    if let Some(tersedia) = update_product.tersedia {
        product.tersedia = tersedia;
    }
    if let Some(diarsipkan) = update_product.diarsipkan {
        product.diarsipkan = diarsipkan;
    }
    let updated_product = product.clone();

    save_products(&state.products_path, &products).map_err(|err| {
        let error_message = format!("Gagal menyimpan produk: {}", err);
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "error": error_message })),
        )
    })?;

    Ok(Json(updated_product))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_read_add_and_save_products() -> Result<(), Box<dyn Error>> {
        let test_path = std::env::temp_dir().join("test_fff_products.json");
        let mut products = load_products(Path::new("../products.json"))?;

        // Load products (should be empty)
        let initial_len = products.len();

        // Add a new product
        let new_product = Product {
            id: "1".to_string(),
            nama: "Frozen Pizza".to_string(),
            kategori: "Makanan Beku".to_string(),
            harga: 50000,
            foto: "frozen_pizza.jpg".to_string(),
            tersedia: true,
            diarsipkan: false,
        };
        products.push(new_product);

        // Save products
        save_products(&test_path, &products)?;

        // Load products again and verify
        let loaded_products = load_products(&test_path)?;
        assert_eq!(loaded_products.len(), initial_len + 1);
        assert_eq!(loaded_products.last().map(|p| p.id.as_str()), Some("1"));

        // Clean up test file
        fs::remove_file(&test_path)?;

        Ok(())
    }
}
