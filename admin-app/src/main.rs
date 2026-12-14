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
use std::{collections::HashSet, path::PathBuf, sync::Arc};
use tokio::sync::RwLock;
use tower_http::services::ServeDir;
mod publish;
mod upload;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let _ = dotenvy::dotenv();
    let admin_password =
        std::env::var("ADMIN_PASSWORD").map_err(|_| "ADMIN_PASSWORD belum diatur di .env")?;
    let state: Arc<AppState> = Arc::new(AppState {
        products_path: PathBuf::from("../products.json"),
        images_path: PathBuf::from("../images"),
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
        .route("/api/publish", post(publish::publish_handler))
        .route_layer(middleware::from_fn_with_state(
            Arc::clone(&state),
            auth::require_auth,
        ));

    let app: Router<_> = Router::new()
        .route("/api/login", post(auth::login_handler))
        .merge(protected_api)
        .nest_service("/assets", ServeDir::new("../assets"))
        .nest_service("/images", ServeDir::new("../images"))
        .fallback_service(ServeDir::new("../admin-ui"))
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await?;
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
