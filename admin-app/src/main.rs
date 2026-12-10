#[allow(dead_code)]
mod products;
mod state;

use axum::{Json, Router, extract::State, routing::get};
use serde_json::{Value, json};
use state::AppState;
use std::{path::PathBuf, sync::Arc};
use tower_http::services::ServeDir;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let state = Arc::new(AppState {
        products_path: PathBuf::from("../products.json"),
        images_path: PathBuf::from("../images"),
    });

    let app: Router<_> = Router::new()
        .route("/api/health", get(health_check))
        .route("/api/products", get(products::get_products_handler))
        .route(
            "/api/products",
            axum::routing::post(products::create_product_handler),
        )
        .route(
            "/api/products/{id}",
            axum::routing::patch(products::update_product_handler),
        )
        .nest_service("/assets", ServeDir::new("../assets"))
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
