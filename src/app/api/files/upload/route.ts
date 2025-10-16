// app/api/files/upload/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { dropbox } from "~/lib/dropbox";
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: Request) {
  // Ensure the user is authenticated
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const encryptedFileBlob = await request.blob();
    const uniqueFilename = `${uuidv4()}.enc`; // .enc signifies encrypted

    const response = await dropbox.filesUpload({
      path: `/${uniqueFilename}`, // All files go into the root of the app folder
      contents: encryptedFileBlob,
      mode: { '.tag': 'add' },
      autorename: true,
      mute: true, // Don't send a notification to the user's Dropbox
    });

    // Return the path Dropbox assigned to the file
    return NextResponse.json(
      { dropboxPath: response.result.path_lower },
      { status: 201 }
    );

  } catch (error) {
    console.error("Dropbox upload error:", error);
    return NextResponse.json(
      { message: "Error uploading to Dropbox" },
      { status: 500 }
    );
  }
}