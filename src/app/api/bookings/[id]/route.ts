import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";

interface RouteParams {
  params: Promise<{ id: string }>;
}

type BookingRow = {
  id: string;
  customer_id: string | null;
  [key: string]: unknown;
};

/**
 * Signed-in bookings are only visible to their owner (or an admin).
 * Guest bookings have no account, so the unguessable booking id in the URL
 * acts as the access token — same as the checkout flow already assumes.
 */
async function canAccessBooking(
  supabase: Awaited<ReturnType<typeof createClient>>,
  booking: BookingRow,
  user: User | null
): Promise<boolean> {
  if (!booking.customer_id) return true;
  if (!user) return false;
  if (user.id === booking.customer_id) return true;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  return profile?.role === "admin";
}

async function getSessionUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const admin = createAdminClient();
  const { supabase: authClient, user } = await getSessionUser();

  const { data: booking, error } = await admin
    .from("bookings")
    .select("*, service:services(*)")
    .eq("id", id)
    .single();

  if (error || !booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  if (!(await canAccessBooking(authClient, booking as BookingRow, user))) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  // Signed-in customers keep name/phone on their profile, not the booking
  // row — attach it so the success screen can fill the WhatsApp message.
  let customer = null;
  if (booking.customer_id) {
    const { data } = await admin
      .from("profiles")
      .select("full_name, phone_number")
      .eq("id", booking.customer_id)
      .maybeSingle();
    customer = data;
  }

  return NextResponse.json({ booking: { ...booking, customer } });
}

interface PatchBody {
  fullName?: string;
  phoneNumber?: string;
  paymentMethod?: "pay_online" | "pay_in_person";
  /** Set to true to finalize a "pay in person" booking straight to confirmed */
  confirmPayInPerson?: boolean;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const body = (await request.json()) as PatchBody;
  const supabase = createAdminClient();
  const { supabase: authClient, user } = await getSessionUser();

  const { data: current, error: fetchError } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !current) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  if (!(await canAccessBooking(authClient, current as BookingRow, user))) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  if (current.status !== "held") {
    return NextResponse.json(
      { error: "This booking is no longer held" },
      { status: 409 }
    );
  }

  if (current.held_until && new Date(current.held_until) < new Date()) {
    await supabase.from("bookings").update({ status: "cancelled" }).eq("id", id);
    return NextResponse.json(
      { error: "This hold has expired. Please choose another time." },
      { status: 410 }
    );
  }

  const updates: Record<string, unknown> = {};
  if (body.fullName && !current.customer_id) updates.guest_name = body.fullName;
  if (body.phoneNumber && !current.customer_id)
    updates.guest_phone = body.phoneNumber;
  if (body.paymentMethod) updates.payment_method = body.paymentMethod;

  // Signed-in customers: keep their phone number current on the profile
  // (used for the WhatsApp payload) rather than on the booking row.
  if (body.phoneNumber && current.customer_id) {
    await supabase
      .from("profiles")
      .update({ phone_number: body.phoneNumber })
      .eq("id", current.customer_id);
  }

  if (body.confirmPayInPerson) {
    if (current.payment_method !== "pay_in_person") {
      return NextResponse.json(
        { error: "This booking is set up for online payment" },
        { status: 400 }
      );
    }
    updates.status = "confirmed";
    updates.held_until = null;
  }

  const { data: updated, error: updateError } = await supabase
    .from("bookings")
    .update(updates)
    .eq("id", id)
    .select("*, service:services(*)")
    .single();

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  return NextResponse.json({ booking: updated });
}
