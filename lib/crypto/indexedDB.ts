// lib/crypto/indexedDB.ts

const DB_NAME = "zero-trust-vault-db";
const DB_VERSION = 1;
const STORE_NAME = "crypto_keys";
const PRIVATE_KEY_ID = "userPrivateKey";

/**
 * Opens a connection to the IndexedDB database.
 * @returns A promise that resolves with the IDBDatabase instance.
 */
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(new Error("Error opening DB"));
    request.onsuccess = () => resolve(request.result);

    // This event only runs when the DB is created or version is upgraded.
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
}

/**
 * Stores the user's private RSA key in IndexedDB.
 * @param privateKey The private CryptoKey to store.
 * @returns A promise that resolves when the key is stored.
 */
export async function storePrivateKey(privateKey: CryptoKey): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(privateKey, PRIVATE_KEY_ID);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(new Error("Error storing private key"));
  });
}

/**
 * Retrieves the user's private RSA key from IndexedDB.
 * @returns A promise that resolves with the CryptoKey or undefined if not found.
 */
export async function getPrivateKey(): Promise<CryptoKey | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(PRIVATE_KEY_ID);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error("Error retrieving private key"));
  });
}