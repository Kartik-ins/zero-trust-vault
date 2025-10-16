// components/upload-form.tsx
"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import * as aes from "~/lib/crypto/aes";
import * as utils from "~/lib/crypto/utils";

export function UploadForm() {
    const [file, setFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            setFile(event.target.files[0]);
        }
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!file) {
            toast.warning("Please select a file to upload.");
            return;
        }

        setIsLoading(true);
        toast.info("Starting secure upload process...");

        try {
            // Step 1: Read the file into an ArrayBuffer
            const fileBuffer = await file.arrayBuffer();

            // Step 2: Generate a new, random AES key for this file
            const aesKey = await aes.generateAesKey();

            // Step 3: Encrypt the file content with the AES key
            const { ciphertext: encryptedFile, iv: fileIv } = await aes.encryptWithAes(
                fileBuffer,
                aesKey
            );

            // Step 4: Encrypt the file's metadata (name, type) with the SAME AES key
            const metadata = { name: file.name, type: file.type };
            const metadataString = JSON.stringify(metadata);
            const encodedMetadata = new TextEncoder().encode(metadataString);
            const { ciphertext: encryptedMetadata, iv: metadataIv } =
                await aes.encryptWithAes(encodedMetadata.buffer, aesKey);

            // Step 5: Upload ONLY the encrypted file content to get a Dropbox path
            const encryptedFileBlob = new Blob([encryptedFile]);
            const uploadResponse = await fetch("/api/files/upload", {
                method: "POST",
                body: encryptedFileBlob,
            });

            if (!uploadResponse.ok) {
                throw new Error("Failed to upload encrypted file to storage.");
            }
            const { dropboxPath } = await uploadResponse.json();

            // Step 6: Store the dropboxPath and encrypted metadata in our database
            const metadataPayload = {
                dropboxPath,
                encryptedMetadata: {
                    iv: utils.arrayBufferToBase64(metadataIv as unknown as BufferSource),
                    encryptedData: utils.arrayBufferToBase64(encryptedMetadata as unknown as BufferSource),
                },
            };

            const dbResponse = await fetch("/api/files", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(metadataPayload),
            });

            if (!dbResponse.ok) {
                throw new Error("Failed to save file metadata to the database.");
            }

            toast.success("File uploaded and encrypted successfully!");
            setFile(null); // Reset the form
            // You might want to trigger a refresh of a file list here
        } catch (error: any) {
            console.error("Upload failed:", error);
            toast.error("Upload Failed", { description: error.message });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="p-6 border rounded-lg bg-white shadow-sm space-y-4 max-w-md mx-auto"
        >
            <div className="space-y-1">
                <h3 className="text-lg font-semibold">Upload a New File</h3>
                <p className="text-sm text-gray-500">
                    Your file will be encrypted in your browser before being uploaded.
                </p>
            </div>
            <Input type="file" onChange={handleFileChange} disabled={isLoading} />
            <Button type="submit" className="w-full" disabled={!file || isLoading}>
                {isLoading ? "Encrypting & Uploading..." : "Upload Securely"}
            </Button>
        </form>
    );
}