import { createClient } from "@/lib/supabase/server";
import type { Service } from "@/types";
import { BookingFlow } from "./BookingFlow";

async function getServices(): Promise<Service[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("services")
    .select("*")
    .eq("is_active", true)
    .order("price", { ascending: true });
  return (data ?? []) as Service[];
}

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const [services, { service }] = await Promise.all([
    getServices(),
    searchParams,
  ]);

  const preselectedId = service ? Number(service) : null;

  return (
    <main className="mx-auto max-w-2xl px-5 pb-36 pt-5 sm:px-6 sm:pt-10">
      <h1 className="type-greeting text-text-primary">Book a cut</h1>
      <p className="mt-1 text-sm text-text-muted">
        Your time is held for 10 minutes after you continue.
      </p>

      <div className="mt-5">
        <BookingFlow services={services} preselectedId={preselectedId} />
      </div>
    </main>
  );
}
