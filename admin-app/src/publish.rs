use crate::state::AppState;
use axum::{Json, extract::State, http::StatusCode};
use serde_json::{Value, json};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::Arc;

fn run_git(repo_dir: &Path, args: &[&str]) -> Result<(), String> {
    let out = Command::new("git")
        .args(args)
        .current_dir(repo_dir)
        .output()
        .map_err(|e| format!("Gagal menjalankan git: {e}"))?;
    if !out.status.success() {
        return Err(String::from_utf8_lossy(&out.stderr).trim().to_string());
    }
    Ok(())
}

fn run_git_publish(repo_dir: &Path) -> Result<String, String> {
    let mut add_args = vec!["add", "--", "products.json"];
    if repo_dir.join("images").exists() {
        add_args.push("images/");
    }
    run_git(repo_dir, &add_args)?;

    let diff_status = Command::new("git")
        .args(["diff", "--cached", "--quiet"])
        .current_dir(repo_dir)
        .status()
        .map_err(|e| format!("Gagal memeriksa perubahan git: {e}"))?;
    if diff_status.success() {
        return Ok("Tidak ada perubahan untuk dipublikasikan".to_string());
    }

    run_git(
        repo_dir,
        &["commit", "-m", "chore(catalog): publish product updates"],
    )?;
    run_git(repo_dir, &["push"])
        .map_err(|e| format!("Gagal push ke GitHub (cek koneksi internet): {e}"))?;

    Ok("Berhasil dipublikasikan ke GitHub".to_string())
}

pub async fn publish_handler(
    State(state): State<Arc<AppState>>,
) -> Result<Json<Value>, (StatusCode, String)> {
    let repo_dir: PathBuf = state
        .products_path
        .parent()
        .unwrap_or(Path::new(".."))
        .to_path_buf();

    let message = tokio::task::spawn_blocking(move || run_git_publish(&repo_dir))
        .await
        .map_err(|e| {
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                format!("Gagal proses task: {e}"),
            )
        })?
        .map_err(|e| (StatusCode::BAD_GATEWAY, e))?;

    Ok(Json(json!({ "status": "ok", "message": message })))
}
