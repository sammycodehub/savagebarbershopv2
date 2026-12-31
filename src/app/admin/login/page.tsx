import { Suspense } from "react";
import Link from "next/link";
import { AdminLoginForm } from "./AdminLoginForm";

export default function AdminLoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6">
      <Suspense fallback={null}>
        <AdminLoginForm />
      </Suspense>
      {/* The installed app has no browser back button */}
      <Link
        href="/"
        className="mt-4 inline-flex min-h-11 items-center justify-center text-sm font-bold text-text-muted underline underline-offset-4"
      >
        Back to the shop
      </Link>
    </main>
  );
}
