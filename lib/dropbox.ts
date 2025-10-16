// lib/dropbox.ts
import { Dropbox } from "dropbox";

// Ensure your Dropbox access token is set in .env.local
if (!process.env.DROPBOX_ACCESS_TOKEN) {
  throw new Error("DROPBOX_ACCESS_TOKEN is not set in environment variables.");
}

// Initialize the Dropbox client with the access token
export const dropbox = new Dropbox({
  accessToken: process.env.DROPBOX_ACCESS_TOKEN,
  fetch: fetch,
});