use serde::{Deserialize, Serialize};
use std::error::Error;
use std::fs;
use std::path::Path;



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

#[cfg(test)] 
mod tests{
    use super::*;

#[test]
fn test_read_add_and_save_products()-> Result<(), Box<dyn Error>> {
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