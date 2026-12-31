import { createClient } from "@/lib/supabase/server";
import { DailyScheduleTable } from "@/components/admin/DailyScheduleTable";
import { TransactionLogs } from "@/components/admin/TransactionLogs";
import { WalkInBlockForm } from "@/components/admin/WalkInBlockForm";
import { DashboardRefresh } from "@/components/admin/DashboardRefresh";
import { formatCurrency, SHOP_TIMEZONE } from "@/lib/utils";
import type { Booking, Payment, Service } from "@/types";

async function getDashboardData() {
  const supabase = await createClient();

  // Accra is UTC+0 all year, so the shop's day is the UTC day.
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setUTCHours(0, 0, 0, 0);
  const tomorrowStart = new Date(todayStart);
  tomorrowStart.setUTCDate(tomorrowStart.getUTCDate() + 1);

  const [
    { data: bookings },
    { data: payments },
    { data: services },
    { data: pending },
  ] = await Promise.all([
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
    supabase.from("payments").select("amount").eq("status", "pending"),
  ]);

  // A hold that has run out is not an appointment.
  const live = ((bookings ?? []) as (Booking & { service: Service })[]).filter(
    (b) =>
      b.status !== "held" || !b.held_until || new Date(b.held_until) > now
  );

  // Signed-in clients keep name and phone on their profile.
  const ids = [...new Set(live.flatMap((b) => b.customer_id ?? []))];
  const { data: profiles } = ids.length
    ? await supabase
        .from("profiles")
        .select("id, full_name, phone_number")
        .in("id", ids)
    : { data: [] };
  const byId = new Map((profiles ?? []).map((p) => [p.id, p]));
  const rows = live.map((b) => ({
    ...b,
    customer: b.customer_id ? byId.get(b.customer_id) ?? null : null,
  }));

  const isToday = (b: Booking) =>
    new Date(b.appointment_timestamp) < tomorrowStart;

  return {
    today: rows.filter(isToday),
    later: rows.filter((b) => !isToday(b)),
    payments: (payments ?? []) as Payment[],
    services: (services ?? []) as Service[],
    pendingAmount: (pending ?? []).reduce((sum, p) => sum + Number(p.amount), 0),
  };
}

export default async function AdminDashboardPage() {
  const { today, later, payments, services, pendingAmount } =
    await getDashboardData();

  const booked = today.filter((b) => b.status !== "held");
  const revenue = booked.reduce((sum, b) => sum + Number(b.service.price), 0);

  const stats = [
    { label: "Confirmed today", value: String(booked.length) },
    { label: "Expected today", value: formatCurrency(revenue) },
    { label: "On hold today", value: String(today.length - booked.length) },
    { label: "Pending Paystack, all dates", value: formatCurrency(pendingAmount) },
  ];

  return (
    <div className="flex flex-col gap-8">
      <DashboardRefresh />
      <div>
        <h1 className="type-greeting text-text-primary">Today</h1>
        <p className="mt-1 text-sm text-text-muted">
          {new Date().toLocaleDateString("en-GH", {
            timeZone: SHOP_TIMEZONE,
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="card-elevated flex flex-col-reverse justify-end rounded-[var(--radius-card)] p-3"
          >
            <dt className="mt-0.5 text-xs text-text-muted">{stat.label}</dt>
            <dd className="text-lg font-bold tabular-nums text-text-primary">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      <section className="flex flex-col gap-3">
        <h2 className="type-heading text-text-primary">Appointments today</h2>
        <DailyScheduleTable bookings={today} empty="No appointments today." />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="type-heading text-text-primary">Block a walk-in</h2>
        <WalkInBlockForm services={services} />
      </section>

      {later.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="type-heading text-text-primary">Coming up</h2>
          <DailyScheduleTable bookings={later} empty="" />
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="type-heading text-text-primary">Recent Paystack payments</h2>
        <TransactionLogs payments={payments} />
      </section>
    </div>
  );
}
