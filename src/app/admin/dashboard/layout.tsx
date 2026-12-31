import { AdminNav } from "@/components/admin/AdminNav";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-bg-canvas text-text-primary">
      <AdminNav />
      <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">{children}</div>
    </div>
  );
}
