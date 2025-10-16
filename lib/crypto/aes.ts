// lib/crypto/aes.ts

/**
 * Generates a new AES-GCM 256-bit key.
 * This key will be used for encrypting and decrypting file content.
 * @returns A Promise that resolves to a CryptoKey.
 */
export async function generateAesKey(): Promise<CryptoKey> {
  const key = await window.crypto.subtle.generateKey(
    {
      name: "AES-GCM",
      length: 256, // Key size in bits
    },
    true, // Make the key extractable so we can wrap it
    ["encrypt", "decrypt"] // Key usages
  );
  return key;
}

/**
 * Encrypts data using AES-GCM.
 * @param data The plaintext data to encrypt (as an ArrayBuffer).
 * @param key The AES CryptoKey to use for encryption.
 * @returns A Promise that resolves to an object containing the ciphertext and the initialization vector (iv).
 */
export async function encryptWithAes(
  data: ArrayBuffer,
  key: CryptoKey
): Promise<{ ciphertext: ArrayBuffer; iv: Uint8Array }> {
  // The IV should be unique for each encryption with the same key.
  // 12 bytes (96 bits) is the recommended size for AES-GCM.
  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  const ciphertext = await window.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    key,
    data
  );

  return { ciphertext, iv };
}

/**
 * Decrypts data using AES-GCM.
 * @param ciphertext The encrypted data (as an ArrayBuffer).
 * @param key The AES CryptoKey to use for decryption.
 * @param iv The initialization vector that was used for encryption.
 * @returns A Promise that resolves to the decrypted plaintext ArrayBuffer.
 */
export async function decryptWithAes(
  ciphertext: ArrayBuffer,
  key: CryptoKey,
  iv: BufferSource // Change to this more accurate type
): Promise<ArrayBuffer> {
  const plaintext = await window.crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    key,
    ciphertext
  );

  return plaintext;
}