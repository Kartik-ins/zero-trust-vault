// app/dashboard/page.tsx
import { getServerSession } from "next-auth";
import { UploadForm } from "@/components/upload-form"; // Use your alias

export default async function DashboardPage() {
  const session = await getServerSession();

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-4 sm:p-8">
        <h1 className="text-3xl font-bold mb-2">
          Welcome, {session?.user?.name}!
        </h1>
        <p className="text-gray-600 mb-8">
          This is your secure file vault. Upload a file to get started.
        </p>

        {/* --- Add the Upload Component here --- */}
        <UploadForm />

        <div className="mt-12">
          {/* We will add the File List component here later */}
        </div>
      </div>
    </main>
  );
}