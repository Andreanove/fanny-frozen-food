use image::ImageFormat;
use std::fs;
use std::path::Path;
use uuid::Uuid;

fn process_and_save_image(bytes: &[u8], image_dir: &Path) -> Result<String, String> {
    let img =
        image::load_from_memory(bytes).map_err(|e| format!("Format gambar tidak valid: {e}"))?;
    let resized = img.thumbnail(800, 800);
    fs::create_dir_all(image_dir).map_err(|e| format!("Gagal membuat folder gambar: {e}"))?;

    let filename = format!("{}.webp", Uuid::new_v4());
    let out_path = image_dir.join(&filename);
    resized
        .save_with_format(&out_path, ImageFormat::WebP)
        .map_err(|e| format!("Gagal menyimpan WebP: {e}"))?;

    Ok(format!("images/{filename}"))
}
