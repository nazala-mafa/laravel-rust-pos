use laravel::mail::Mailable;

#[derive(Mailable)]
#[mail(subject = "Kata sandi akun Anda telah diubah")]
pub struct PasswordChanged {
    #[mail(to)]
    pub email: String,
    pub name: String,
}

#[derive(Mailable)]
#[mail(subject = "Email akun Anda telah diubah")]
pub struct EmailChanged {
    #[mail(to)]
    pub old_email: String,
    pub new_email: String,
}
