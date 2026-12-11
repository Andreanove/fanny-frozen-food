use crate::state::AppState;
use axum::{
    Json,
    extract::State,
    http::{HeaderValue, StatusCode, header},
    response::{IntoResponse, Response},
};
use serde::Deserialize;
use serde_json::json;
use std::sync::Arc;
use uuid::Uuid;

const SESSION_COOKIE_NAME: &str = "fff_session";

#[derive(Deserialize)]
pub struct LoginPayLoad {
    pub password: String,
}

pub async fn login_handler(
    State(state): State<Arc<AppState>>,
    Json(payload): Json<LoginPayLoad>,
) -> Result<Response, StatusCode> {
    if payload.password != state.admin_password {
        return Err(StatusCode::UNAUTHORIZED);
    }

    let token = Uuid::new_v4().to_string();
    state.sessions.write().await.insert(token.clone());

    let cookie = format!("{SESSION_COOKIE_NAME}={token}; HttpOnly; SameSite=Strict; Path=/");
    let cookie_header =
        HeaderValue::from_str(&cookie).map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok((
        StatusCode::OK,
        [(header::SET_COOKIE, cookie_header)],
        Json(json!({ "status": "ok"})),
    )
        .into_response())
}
