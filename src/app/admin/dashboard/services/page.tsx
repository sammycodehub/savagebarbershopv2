import { createClient } from "@/lib/supabase/server";
import type { Service } from "@/types";
import { formatCurrency, formatDuration } from "@/lib/utils";
import { CsvSyncForm } from "./CsvSyncForm";
import { Badge } from "@/components/ui/Badge";

async function getServices(): Promise<Service[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("services")
    .select("*")
    .order("price", { ascending: true });
  return (data ?? []) as Service[];
}

export default async function AdminServicesPage() {
  const services = await getServices();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="type-greeting text-text-primary">Services</h1>
        <p className="mt-1 text-sm text-text-muted">
          Prices, durations and hours come from the shop&apos;s CSV file.
        </p>
      </div>

      <CsvSyncForm />

      <ul className="card-elevated divide-y divide-border-subtle rounded-[var(--radius-card)] px-4">
        {services.map((service) => (
          <li key={service.id} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="type-card-title break-words text-text-primary">
                {service.service_name}
              </p>
              <p className="text-sm tabular-nums text-text-muted">
                {formatDuration(service.duration_mins)},{" "}
                {formatCurrency(service.price)}
              </p>
            </div>
            <Badge tone={service.is_active ? "success" : "neutral"}>
              {service.is_active ? "Active" : "Inactive"}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
