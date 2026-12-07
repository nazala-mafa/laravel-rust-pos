//! TOTP (RFC 6238) untuk autentikasi dua faktor: SHA-1, 6 digit, periode 30 detik.

use hmac::{Hmac, Mac};
use sha1::Sha1;

const ALPHABET: &[u8; 32] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const PERIOD: u64 = 30;

pub fn generate_secret() -> String {
    // 32 karakter acak dari alfabet base32 (160 bit).
    laravel::str::random(32)
        .bytes()
        .map(|byte| ALPHABET[usize::from(byte) % ALPHABET.len()] as char)
        .collect()
}

/// URI `otpauth://` untuk dipindai aplikasi autentikator.
pub fn provisioning_uri(issuer: &str, account: &str, secret: &str) -> String {
    let (issuer, account) = (percent_encode(issuer), percent_encode(account));
    format!("otpauth://totp/{issuer}:{account}?secret={secret}&issuer={issuer}&algorithm=SHA1&digits=6&period=30")
}

/// Menerima kode pada jendela ±1 periode untuk menoleransi selisih jam.
pub fn verify(secret: &str, code: &str, unix_time: u64) -> bool {
    let code = code.trim().replace(' ', "");
    let Some(key) = decode_base32(secret) else {
        return false;
    };
    let counter = unix_time / PERIOD;

    (counter.saturating_sub(1)..=counter + 1).any(|step| constant_time_eq(&code_at(&key, step), &code))
}

/// Kode yang berlaku pada waktu tertentu; dipakai pengujian untuk meniru aplikasi autentikator.
pub fn code_for(secret: &str, unix_time: u64) -> Option<String> {
    Some(code_at(&decode_base32(secret)?, unix_time / PERIOD))
}

fn code_at(key: &[u8], counter: u64) -> String {
    let mut mac = Hmac::<Sha1>::new_from_slice(key).expect("HMAC menerima kunci dengan panjang berapa pun");
    mac.update(&counter.to_be_bytes());
    let digest = mac.finalize().into_bytes();

    let offset = usize::from(digest[19] & 0x0f);
    let binary = u32::from_be_bytes([
        digest[offset] & 0x7f,
        digest[offset + 1],
        digest[offset + 2],
        digest[offset + 3],
    ]);

    format!("{:06}", binary % 1_000_000)
}

fn decode_base32(input: &str) -> Option<Vec<u8>> {
    let mut bytes = Vec::with_capacity(input.len() * 5 / 8);
    let (mut buffer, mut bits) = (0u32, 0u32);

    for character in input.trim_end_matches('=').bytes() {
        let value = ALPHABET
            .iter()
            .position(|&candidate| candidate == character.to_ascii_uppercase())?;
        buffer = (buffer << 5) | value as u32;
        bits += 5;
        if bits >= 8 {
            bits -= 8;
            bytes.push((buffer >> bits) as u8);
            buffer &= (1 << bits) - 1;
        }
    }

    Some(bytes)
}

fn constant_time_eq(a: &str, b: &str) -> bool {
    a.len() == b.len() && a.bytes().zip(b.bytes()).fold(0, |diff, (x, y)| diff | (x ^ y)) == 0
}

fn percent_encode(value: &str) -> String {
    value
        .bytes()
        .map(|byte| match byte {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => (byte as char).to_string(),
            _ => format!("%{byte:02X}"),
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    // Vektor uji RFC 6238 (secret "12345678901234567890", SHA-1), diambil 6 digit terakhir.
    const RFC_SECRET: &str = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";

    #[test]
    fn matches_rfc_6238_vectors() {
        assert!(verify(RFC_SECRET, "287082", 59));
        assert!(verify(RFC_SECRET, "081804", 1_111_111_109));
        assert!(verify(RFC_SECRET, "050471", 1_111_111_111));
        assert!(!verify(RFC_SECRET, "000000", 59));
    }

    #[test]
    fn generated_secrets_are_valid_base32() {
        let secret = generate_secret();
        assert_eq!(secret.len(), 32);
        assert!(decode_base32(&secret).is_some());
    }
}
