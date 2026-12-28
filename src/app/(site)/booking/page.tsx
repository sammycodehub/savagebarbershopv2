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

const STEPS = ["Service", "Date & time", "Checkout"];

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
    <main className="mx-auto max-w-3xl px-6 py-16">
      <p className="font-mono text-xs font-medium uppercase tracking-[0.3em] text-savage-gold">
        Book your cut
      </p>
      <h1 className="font-display mt-3 text-6xl leading-none text-neon-silver sm:text-7xl">
        Reserve your chair
      </h1>
      <p className="mt-4 max-w-md text-muted-gray">
        Pick a service and a time — we&apos;ll hold your slot for 10 minutes
        while you finish checkout.
      </p>

      <ol className="mt-10 flex items-center gap-3">
        {STEPS.map((step, i) => (
          <li key={step} className="flex items-center gap-3">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full border font-mono text-xs ${
                i === 0
                  ? "border-savage-gold bg-savage-gold/15 text-savage-gold"
                  : "border-border-slate text-muted-gray"
              }`}
            >
              {i + 1}
            </span>
            <span
              className={`font-mono text-xs uppercase tracking-widest ${
                i === 0 ? "text-neon-silver" : "text-muted-gray"
              }`}
            >
              {step}
            </span>
            {i < STEPS.length - 1 && (
              <span className="mx-1 h-px w-8 bg-border-slate" aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>

      <div className="mt-10">
        <BookingFlow services={services} preselectedId={preselectedId} />
      </div>
    </main>
  );
}
