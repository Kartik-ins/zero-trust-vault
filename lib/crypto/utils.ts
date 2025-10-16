// lib/crypto/utils.ts

/**
 * Converts a string to an ArrayBuffer.
 * @param str The string to convert.
 * @returns The ArrayBuffer representation.
 */
export function str2ab(str: string): ArrayBuffer {
  const buf = new ArrayBuffer(str.length);
  const bufView = new Uint8Array(buf);
  for (let i = 0, strLen = str.length; i < strLen; i++) {
    bufView[i] = str.charCodeAt(i);
  }
  return buf;
}

/**
 * Converts an ArrayBuffer to a Base64 encoded string.
 * @param buffer The ArrayBuffer to convert.
 * @returns The Base64 encoded string.
 */
// lib/crypto/utils.ts

export function arrayBufferToBase64(buffer: BufferSource): string {
  // This robustly handles all BufferSource types (ArrayBuffer, all TypedArrays, and DataView)
  // by creating a new Uint8Array that views the exact same memory region.
  const uint8Array = new Uint8Array(
    buffer instanceof ArrayBuffer ? buffer : buffer.buffer,
    buffer instanceof ArrayBuffer ? 0 : buffer.byteOffset,
    buffer instanceof ArrayBuffer ? buffer.byteLength : buffer.byteLength
  );

  let binary = '';
  const len = uint8Array.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(uint8Array[i]);
  }
  return window.btoa(binary);
}

/**
 * Converts a Base64 encoded string to an ArrayBuffer.
 * @param base64 The Base64 encoded string.
 * @returns The ArrayBuffer representation.
 */
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary_string = window.atob(base64);
  const len = binary_string.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary_string.charCodeAt(i);
  }
  return bytes.buffer;
}
