use crate::state::AppState;
use axum::{
    Json,
    extract::Request,
    extract::State,
    http::{HeaderValue, StatusCode, header},
    middleware::Next,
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

fn extract_session_token(req: &Request) -> Option<String> {
    let cookie_header = req.headers().get(header::COOKIE)?.to_str().ok()?;
    let prefix = format!("{SESSION_COOKIE_NAME}=");
    cookie_header
        .split(';')
        .find_map(|part| part.trim().strip_prefix(&prefix))
        .map(str::to_string)
}

pub async fn require_auth(
    State(state): State<Arc<AppState>>,
    req: Request,
    next: Next,
) -> Result<Response, StatusCode> {
    let token = extract_session_token(&req).ok_or(StatusCode::UNAUTHORIZED)?;
    let is_valid = state.sessions.read().await.contains(&token);
    if !is_valid {
        return Err(StatusCode::UNAUTHORIZED);
    }
    Ok(next.run(req).await)
}
