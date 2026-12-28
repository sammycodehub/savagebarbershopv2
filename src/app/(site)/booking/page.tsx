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
    <main className="mx-auto max-w-2xl px-4 pb-36 pt-8 sm:px-6 sm:pt-12">
      <h1 className="font-display text-5xl leading-none text-text-on-dark sm:text-6xl">
        Book a cut
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-text-muted-dark">
        Pick a service and a time. Your slot is held for 10 minutes while you
        finish checkout.
      </p>

      <div className="mt-8">
        <BookingFlow services={services} preselectedId={preselectedId} />
      </div>
    </main>
  );
}
