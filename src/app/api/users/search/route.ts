// app/api/users/search/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: Request) {
  // 1. Authenticate the user making the request
  const session = await getServerSession();
  if (!session?.user?.email) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  // 2. Get the search query from the URL
  const { searchParams } = new URL(request.url);
  const emailQuery = searchParams.get("email");

  if (!emailQuery) {
    return NextResponse.json(
      { message: "Email query parameter is required" },
      { status: 400 }
    );
  }

  try {
    // 3. Find users whose email contains the query string
    // IMPORTANT: Exclude the current user from the search results
    const users = await prisma.user.findMany({
      where: {
        email: {
          contains: emailQuery,
          mode: "insensitive", // Case-insensitive search
        },
        NOT: {
          email: session.user.email, // Don't allow sharing with oneself
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
      },
      take: 5, // Limit results to prevent abuse
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error("User search error:", error);
    return NextResponse.json(
      { message: "An error occurred while searching for users" },
      { status: 500 }
    );
  }
}