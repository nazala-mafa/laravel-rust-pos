use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::Sometimes;

use super::ListQuery;
use crate::models::User;

#[laravel::input(fills = User)]
#[validate(authenticated)]
pub struct NewUser {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, email, max_length(255), unique(User::email))]
    pub email: String,
    #[validate(required, password, confirmed)]
    pub password: String,
}

#[laravel::input(fills = User)]
#[validate(authenticated)]
pub struct EditUser {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, email, max_length(255), unique(User::email, ignore = route("user")))]
    pub email: String,
    #[validate(required, password, confirmed)]
    pub password: Sometimes<String>,
}

#[laravel::auth::page(home)]
pub async fn index(Query(list): Query<ListQuery>) -> laravel::Result<Page> {
    let users = User::query()
        .order_by(User::created_at.desc())
        .order_by(User::id.desc())
        .paginate(list.per_page)
        .await?
        .with_query_string();

    Ok(inertia::render("users/Index", props! { users }))
}

pub async fn create() -> Page {
    inertia::render("users/Create", props! {})
}

pub async fn store(Valid(input): Valid<NewUser>) -> laravel::Result<Redirect> {
    let user = create!(User { ..input }).await?;

    Ok(redirect!(show, &user).with("status", "User created."))
}

pub async fn show(user: User) -> Page {
    inertia::render("users/Show", props! { user })
}

pub async fn edit(user: User) -> Page {
    inertia::render("users/Edit", props! { user })
}

pub async fn update(mut user: User, Valid(input): Valid<EditUser>) -> laravel::Result<Redirect> {
    update!(user { ..input }).await?;

    Ok(redirect!(show, &user).with("status", "User updated."))
}

pub async fn destroy(user: User) -> laravel::Result<Redirect> {
    user.delete().await?;

    Ok(redirect!(index).with("status", "User deleted."))
}
