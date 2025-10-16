// lib/crypto/rsa.ts

/**
 * Generates an RSA-OAEP 2048-bit key pair.
 * The private key is non-extractable by default for security,
 * but we make it extractable here for backup/recovery purposes.
 * @returns A Promise that resolves to a CryptoKeyPair object.
 */
export async function generateRsaKeyPair(): Promise<CryptoKeyPair> {
  const keyPair = await window.crypto.subtle.generateKey(
    {
      name: "RSA-OAEP",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]), // Standard exponent 65537
      hash: "SHA-256",
    },
    true, // Make the key extractable
    ["wrapKey", "unwrapKey"] // Key usages
  );
  return keyPair;
}

/**
 * Exports a CryptoKey (public or private) into JWK format.
 * JWK (JSON Web Key) is a standard, portable JSON format for crypto keys.
 * @param key The CryptoKey to export.
 * @returns A Promise that resolves to the key in JWK format.
 */
export async function exportJwk(key: CryptoKey): Promise<JsonWebKey> {
  const jwk = await window.crypto.subtle.exportKey("jwk", key);
  return jwk;
}