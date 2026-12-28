import { createClient } from "@/lib/supabase/server";
import { DailyScheduleTable } from "@/components/admin/DailyScheduleTable";
import { TransactionLogs } from "@/components/admin/TransactionLogs";
import { WalkInBlockForm } from "@/components/admin/WalkInBlockForm";
import { DashboardRefresh } from "@/components/admin/DashboardRefresh";
import type { Booking, Payment, Service } from "@/types";

async function getDashboardData() {
  const supabase = await createClient();

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const [{ data: bookings }, { data: payments }, { data: services }] =
    await Promise.all([
      supabase
        .from("bookings")
        .select("*, service:services(*)")
        .gte("appointment_timestamp", todayStart.toISOString())
        .in("status", ["confirmed", "held", "completed"])
        .order("appointment_timestamp", { ascending: true }),
      supabase
        .from("payments")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10),
      supabase.from("services").select("*").eq("is_active", true),
    ]);

  return {
    bookings: (bookings ?? []) as (Booking & { service: Service })[],
    payments: (payments ?? []) as Payment[],
    services: (services ?? []) as Service[],
  };
}

export default async function AdminDashboardPage() {
  const { bookings, payments, services } = await getDashboardData();

  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const held = bookings.filter((b) => b.status === "held");
  const todaysRevenue = confirmed.reduce(
    (sum, b) => sum + Number(b.service.price),
    0
  );
  const pendingAmount = payments
    .filter((p) => p.status === "pending")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const stats = [
    { label: "Today's appointments", value: String(bookings.length) },
    { label: "Confirmed", value: String(confirmed.length) },
    {
      label: "Expected revenue",
      value: `GH₵${todaysRevenue.toFixed(2)}`,
    },
    { label: "Awaiting payment", value: String(held.length) },
    {
      label: "Pending Paystack",
      value: `GH₵${pendingAmount.toFixed(2)}`,
    },
  ];

  return (
    <div className="flex flex-col gap-10">
      <DashboardRefresh />
      <div>
        <p className="font-mono text-xs font-medium uppercase tracking-[0.3em] text-savage-gold">
          Admin
        </p>
        <h1 className="font-display mt-2 text-5xl leading-none text-neon-silver">
          Schedule
        </h1>
        <p className="mt-2 text-sm text-muted-gray">
          {new Date().toLocaleDateString("en-GH", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-border-slate bg-surface-charcoal p-4"
          >
            <p className="font-mono text-2xl font-semibold text-savage-gold">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-muted-gray">{stat.label}</p>
          </div>
        ))}
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-3xl text-neon-silver">
          Block a walk-in slot
        </h2>
        <WalkInBlockForm services={services} />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-3xl text-neon-silver">Appointments</h2>
        <DailyScheduleTable bookings={bookings} />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-3xl text-neon-silver">
          Recent Paystack transactions
        </h2>
        <TransactionLogs payments={payments} />
      </section>
    </div>
  );
}
