use laravel::auth::Auth;
use laravel::db::{self, col};
use laravel::hash::Password;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::models::User;

#[derive(db::FromRow)]
struct SessionRow {
    id: String,
    ip_address: Option<String>,
    user_agent: Option<String>,
    last_activity: Timestamp,
}

#[derive(Serialize)]
pub struct ActiveSession {
    ip_address: Option<String>,
    user_agent: Option<String>,
    last_activity: Timestamp,
    current: bool,
}

#[laravel::input]
#[validate(authenticated, form = "sessions")]
pub struct LogoutOtherDevices {
    #[validate(required, current_password)]
    pub current_password: Password,
}

pub async fn active(user: &User, current_id: &str) -> laravel::Result<Vec<ActiveSession>> {
    let rows: Vec<SessionRow> = db::table("sessions")
        .filter(col("user_id").eq(user.id))
        .order_by(col("last_activity").desc())
        .get()
        .await?;

    Ok(rows
        .into_iter()
        .map(|row| ActiveSession {
            current: row.id == current_id,
            ip_address: row.ip_address,
            user_agent: row.user_agent,
            last_activity: row.last_activity,
        })
        .collect())
}

pub async fn destroy(auth: Auth<User>, Valid(input): Valid<LogoutOtherDevices>) -> laravel::Result<Redirect> {
    auth.update_password(&input.current_password).await?;

    Ok(Redirect::back().with("status", "Perangkat lain telah dikeluarkan."))
}
