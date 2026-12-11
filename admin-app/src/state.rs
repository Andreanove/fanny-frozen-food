use std::collections::HashSet;
use std::path::PathBuf;
use tokio::sync::RwLock;

#[derive(Debug)]
pub struct AppState {
    pub products_path: PathBuf,
    pub images_path: PathBuf,
    pub admin_password: String,
    pub sessions: RwLock<HashSet<String>>,
}
