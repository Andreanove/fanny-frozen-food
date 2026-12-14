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

pub fn filter_relevant_git_status(porcline_output: &str) -> Vec<String> {
    porcline_output
        .lines()
        .filter_map(|line| {
            if line.len() < 4 {
                return None;
            }
            let raw_path = line.get(3..)?.trim();

            let target_path = raw_path.split(" -> ").last().unwrap_or(raw_path);

            let cleaned_path = target_path.trim_matches('"');

            let is_relevant =
                cleaned_path == "products.json" || cleaned_path.starts_with("images/");

            if is_relevant {
                Some(line.to_string())
            } else {
                None
            }
        })
        .collect()
}

pub async fn get_git_status_handler(
    State(state): State<Arc<AppState>>,
) -> Result<Json<Value>, (StatusCode, String)> {
    let repo_dir: PathBuf = state
        .products_path
        .parent()
        .unwrap_or(Path::new(".."))
        .to_path_buf();

    let git_status_output = tokio::task::spawn_blocking(move || {
        Command::new("git")
            .args(["status", "--porcelain"])
            .current_dir(repo_dir)
            .output()
            .map_err(|e| format!("Gagal menjalankan git status: {e}"))
    })
    .await
    .map_err(|e| {
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            format!("Gagal proses task: {e}"),
        )
    })?
    .map_err(|e| (StatusCode::BAD_GATEWAY, e))?;

    if !git_status_output.status.success() {
        return Err((
            StatusCode::BAD_GATEWAY,
            String::from_utf8_lossy(&git_status_output.stderr)
                .trim()
                .to_string(),
        ));
    }

    let stdout = String::from_utf8_lossy(&git_status_output.stdout);
    let relevant_files = filter_relevant_git_status(&stdout);
    Ok(Json(
        json!({ "has_changes": !relevant_files.is_empty(), "status": "ok", "relevant_changes": relevant_files }),
    ))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_filter_relevant_git_status() {
        let sample = concat!(
            " M products.json\n",
            "?? images/bakso.webp\n",
            "?? images/\n",
            " M README.md\n",
            "M admin-app/src/main.rs\n"
        );
        let result = filter_relevant_git_status(sample);

        assert_eq!(result.len(), 3);
        assert_eq!(
            result,
            vec![
                " M products.json".to_string(),
                "?? images/bakso.webp".to_string(),
                "?? images/".to_string()
            ]
        );
    }

    #[test]
    fn test_filter_relevant_git_status_empty() {
        let result = filter_relevant_git_status("");
        assert!(result.is_empty());
    }
}
