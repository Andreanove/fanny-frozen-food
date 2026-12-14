use crate::state::AppState;
use axum::{
    Json,
    extract::{Multipart, State},
    http::StatusCode,
};
use image::ImageFormat;
use serde_json::{Value, json};
use std::fs;
use std::path::Path;
use std::sync::Arc;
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

pub async fn upload_handler(
    State(state): State<Arc<AppState>>,
    mut multipart: Multipart,
) -> Result<Json<Value>, (StatusCode, String)> {
    while let Some(field) = multipart.next_field().await.map_err(|e| {
        (
            StatusCode::BAD_REQUEST,
            format!("Multipart tidak valid: {e}"),
        )
    })? {
        let bytes = field
            .bytes()
            .await
            .map_err(|e| (StatusCode::BAD_REQUEST, format!("Gagal membaca file: {e}")))?;

        if bytes.is_empty() {
            continue;
        }

        let images_dir = state.images_path.clone();
        let foto_path =
            tokio::task::spawn_blocking(move || process_and_save_image(&bytes, &images_dir))
                .await
                .map_err(|e| {
                    (
                        StatusCode::INTERNAL_SERVER_ERROR,
                        format!("Gagal proses task: {e}"),
                    )
                })?
                .map_err(|e| (StatusCode::BAD_REQUEST, e))?;

        return Ok(Json(json!({ "foto": foto_path })));
    }

    Err((
        StatusCode::BAD_REQUEST,
        "Tidak ada file foto yang diunggah".to_string(),
    ))
}
