use laravel::prelude::*;
use laravel::{http::middleware::PreventRequestForgery, routing::resource};

use crate::http::handlers::{users, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    resource!(users);

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
