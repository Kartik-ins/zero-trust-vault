// app/api/files/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";

const prisma = new PrismaClient();

const fileCreateSchema = z.object({
  dropboxPath: z.string().min(1),
  encryptedMetadata: z.object({
    iv: z.string(),
    encryptedData: z.string(),
  }),
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session?.user?.email) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const validation = fileCreateSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { message: "Invalid input", errors: validation.error.issues },
        { status: 400 }
      );
    }

    const { dropboxPath, encryptedMetadata } = validation.data;

    const newFile = await prisma.file.create({
      data: {
        ownerId: user.id,
        dropboxPath: dropboxPath,
        encryptedMetadata: encryptedMetadata, // Prisma handles the JSON object
      },
    });

    return NextResponse.json(newFile, { status: 201 });
  } catch (error) {
    console.error("File creation error:", error);
    return NextResponse.json(
      { message: "Error creating file record" },
      { status: 500 }
    );
  }
}