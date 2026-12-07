use serde::{Deserialize, Serialize};

pub struct product {
    pub id: i32,
    pub nama: String,
    pub kategori: String,
    pub harga: f32,
    pub foto: String,
    pub tersedia: bool,
    pub diarsipkan: bool,
}