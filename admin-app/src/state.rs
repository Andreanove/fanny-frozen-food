use std::path::PathBuf;

#[derive(Debug, Clone)]
pub struct AppState {
    pub products_path: PathBuf,
    pub images_path: PathBuf,
}
