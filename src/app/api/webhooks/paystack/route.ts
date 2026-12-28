import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyPaystackSignature } from "@/lib/paystack";

interface PaystackEvent {
  event: string;
  data: {
    reference: string;
    status: string;
    amount?: number; // in subunits (pesewas)
    currency?: string;
    gateway_response?: string;
    [key: string]: unknown;
  };
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  const isValid = await verifyPaystackSignature(rawBody, signature);
  if (!isValid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: PaystackEvent;
  try {
    payload = JSON.parse(rawBody) as PaystackEvent;
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const supabase = createAdminClient();

  if (payload.event === "charge.success" || payload.event === "charge.failed") {
    const { reference } = payload.data;

    const { data: payment } = await supabase
      .from("payments")
      .select("*")
      .eq("paystack_reference", reference)
      .single();

    // Always acknowledge — Paystack retries on non-2xx, and an unknown or
    // already-reconciled reference needs no action.
    if (!payment || payment.status !== "pending") {
      return NextResponse.json({ received: true });
    }

    // Confirm the gateway actually collected what we asked for before
    // marking the booking paid.
    if (payload.event === "charge.success") {
      const amountMatches =
        payload.data.amount === Math.round(Number(payment.amount) * 100);
      const currencyMatches =
        !payload.data.currency || payload.data.currency === payment.currency;

      if (!amountMatches || !currencyMatches) {
        console.error(
          `Paystack webhook amount/currency mismatch for ${reference}: ` +
            `expected ${payment.amount} ${payment.currency}, ` +
            `got ${payload.data.amount} ${payload.data.currency}`
        );
        await supabase
          .from("payments")
          .update({
            status: "failed",
            gateway_response: payload.data,
          })
          .eq("paystack_reference", reference);
        await supabase
          .from("bookings")
          .update({ status: "cancelled" })
          .eq("id", payment.booking_id)
          .eq("status", "held");
        return NextResponse.json({ received: true });
      }

      await supabase
        .from("payments")
        .update({ status: "success", gateway_response: payload.data })
        .eq("paystack_reference", reference);

      // Only confirm a booking whose hold is still live — never resurrect
      // a cancelled or expired one.
      const { data: booking } = await supabase
        .from("bookings")
        .select("status, held_until")
        .eq("id", payment.booking_id)
        .single();

      const holdLive =
        booking?.status === "held" &&
        (!booking.held_until || new Date(booking.held_until) > new Date());

      if (holdLive) {
        await supabase
          .from("bookings")
          .update({ status: "confirmed", held_until: null })
          .eq("id", payment.booking_id);
      } else {
        console.error(
          `Payment ${reference} succeeded but booking ${payment.booking_id} is ${booking?.status}`
        );
      }
    } else {
      await supabase
        .from("payments")
        .update({ status: "failed", gateway_response: payload.data })
        .eq("paystack_reference", reference);

      await supabase
        .from("bookings")
        .update({ status: "cancelled" })
        .eq("id", payment.booking_id)
        .eq("status", "held");
    }
  }

  return NextResponse.json({ received: true });
}
