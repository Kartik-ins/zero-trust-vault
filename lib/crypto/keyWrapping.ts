// lib/crypto/keyWrapping.ts
import { base64ToArrayBuffer, arrayBufferToBase64 } from "./utils";

/**
 * Wraps (encrypts) an AES key using a public RSA key.
 * @param keyToWrap The AES CryptoKey to be wrapped.
 * @param wrappingKey The public RSA CryptoKey to wrap with.
 * @returns A Promise that resolves to the Base64 encoded wrapped key.
 */
export async function wrapKey(
  keyToWrap: CryptoKey,
  wrappingKey: CryptoKey
): Promise<string> {
  const wrappedKeyBuffer = await window.crypto.subtle.wrapKey(
    "raw", // The format of the key to be wrapped
    keyToWrap,
    wrappingKey,
    {
      name: "RSA-OAEP",
    }
  );
  return arrayBufferToBase64(wrappedKeyBuffer);
}

/**
 * Unwraps (decrypts) an AES key using a private RSA key.
 * @param wrappedKeyBase64 The Base64 encoded key to be unwrapped.
 * @param unwrappingKey The private RSA CryptoKey to unwrap with.
 * @returns A Promise that resolves to the unwrapped AES CryptoKey.
 */
export async function unwrapKey(
  wrappedKeyBase64: string,
  unwrappingKey: CryptoKey
): Promise<CryptoKey> {
  const wrappedKeyBuffer = base64ToArrayBuffer(wrappedKeyBase64);

  const unwrappedKey = await window.crypto.subtle.unwrapKey(
    "raw", // The format of the wrapped key
    wrappedKeyBuffer,
    unwrappingKey,
    {
      name: "RSA-OAEP",
    },
    {
      name: "AES-GCM", // Algorithm of the key being unwrapped
      length: 256,
    },
    true, // Make the unwrapped key extractable
    ["encrypt", "decrypt"] // Usages for the unwrapped key
  );

  return unwrappedKey;
}