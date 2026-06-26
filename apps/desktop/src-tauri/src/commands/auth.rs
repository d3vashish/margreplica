use crate::db::DbState;
use bcrypt::{hash, verify, DEFAULT_COST};
use serde::{Deserialize, Serialize};
use tauri::State;
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AuthSession {
    pub token: String,
    pub user_id: i64,
    pub username: String,
    pub full_name: Option<String>,
    pub role: String,
}

#[derive(Debug, Deserialize)]
pub struct LoginInput {
    pub username: String,
    pub password: String,
}

#[tauri::command]
pub fn authenticate(
    state: State<'_, DbState>,
    input: LoginInput,
) -> Result<AuthSession, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    let user = conn.query_row(
        "SELECT id, username, password_hash, full_name, role, is_active FROM users WHERE username = ?1",
        [&input.username],
        |row| {
            Ok((
                row.get::<_, i64>(0)?,
                row.get::<_, String>(1)?,
                row.get::<_, String>(2)?,
                row.get::<_, Option<String>>(3)?,
                row.get::<_, String>(4)?,
                row.get::<_, i64>(5)?,
            ))
        },
    ).map_err(|_| "invalid credentials".to_string())?;

    let (user_id, username, password_hash, full_name, role, is_active) = user;

    if is_active == 0 {
        return Err("account disabled".to_string());
    }

    let password_valid = verify(&input.password, &password_hash)
        .map_err(|_| "invalid credentials".to_string())?;

    if !password_valid {
        return Err("invalid credentials".to_string());
    }

    let token = Uuid::new_v4().to_string();

    Ok(AuthSession {
        token,
        user_id,
        username,
        full_name,
        role,
    })
}

#[tauri::command]
pub fn change_password(
    state: State<'_, DbState>,
    user_id: i64,
    old_password: String,
    new_password: String,
) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    let current_hash: String = conn.query_row(
        "SELECT password_hash FROM users WHERE id = ?1",
        [user_id],
        |row| row.get(0),
    ).map_err(|_| "user not found".to_string())?;

    let password_valid = verify(&old_password, &current_hash)
        .map_err(|_| "current password incorrect".to_string())?;

    if !password_valid {
        return Err("current password incorrect".to_string());
    }

    let new_hash = hash(&new_password, DEFAULT_COST)
        .map_err(|e| format!("hash error: {}", e))?;

    conn.execute(
        "UPDATE users SET password_hash = ?1, updated_at = datetime('now') WHERE id = ?2",
        rusqlite::params![new_hash, user_id],
    ).map_err(|e| e.to_string())?;

    Ok(true)
}

pub fn hash_password(password: &str) -> Result<String, String> {
    hash(password, DEFAULT_COST).map_err(|e| format!("hash error: {}", e))
}
