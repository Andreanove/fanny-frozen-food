mod auth;
#[allow(dead_code)]
mod products;
mod state;
use axum::{
    Json, Router,
    extract::{DefaultBodyLimit, State},
    middleware,
    routing::{get, patch, post},
};
use serde_json::{Value, json};
use state::AppState;
use std::{
    collections::HashSet,
    path::{Path, PathBuf},
    sync::Arc,
};
use tokio::sync::RwLock;
use tower_http::services::{ServeDir, ServeFile};
mod assets;
mod publish;
mod upload;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let _ = dotenvy::dotenv();
    let admin_password =
        std::env::var("ADMIN_PASSWORD").map_err(|_| "ADMIN_PASSWORD belum diatur di .env")?;
    let repo_root = resolve_repo_root();
    let state: Arc<AppState> = Arc::new(AppState {
        products_path: repo_root.join("products.json"),
        images_path: repo_root.join("images"),
        admin_password,
        sessions: RwLock::new(HashSet::new()),
    });
    let protected_api = Router::new()
        .route("/api/health", get(health_check))
        .route("/api/products", get(products::get_products_handler))
        .route(
            "/api/products",
            axum::routing::post(products::create_product_handler),
        )
        .route(
            "/api/products/{id}",
            patch(products::update_product_handler),
        )
        .route(
            "/api/upload",
            post(upload::upload_handler).layer(DefaultBodyLimit::max(10 * 1024 * 1024)),
        )
        .route("/api/git-status", get(publish::get_git_status_handler))
        .route("/api/publish", post(publish::publish_handler))
        .route_layer(middleware::from_fn_with_state(
            Arc::clone(&state),
            auth::require_auth,
        ));

    let app: Router<_> = Router::new()
        .route("/api/login", post(auth::login_handler))
        .merge(protected_api)
        .nest_service("/assets", ServeDir::new(repo_root.join("assets")))
        .nest_service("/images", ServeDir::new(repo_root.join("images")))
        .route_service("/katalog", ServeFile::new(repo_root.join("index.html")))
        .route_service(
            "/products.json",
            ServeFile::new(repo_root.join("products.json")),
        )
        .fallback(assets::serve_admin_ui)
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await?;
    if let Err(err) = open::that("http://127.0.0.1:3000") {
        eprintln!("Gagal membuka browser: {}", err);
    }
    println!("Server berjalan di http://127.0.0.1:3000");
    axum::serve(listener, app).await?;
    Ok(())
}

async fn health_check(State(state): State<Arc<AppState>>) -> Json<Value> {
    Json(json!({
        "status": "ok",
        "products_exists": state.products_path.exists(),
        "images_exists": state.images_path.exists(),
    }))
}

fn resolve_repo_root() -> PathBuf {
    if Path::new("products.json").exists() {
        PathBuf::from(".")
    } else {
        PathBuf::from("..")
    }
}
