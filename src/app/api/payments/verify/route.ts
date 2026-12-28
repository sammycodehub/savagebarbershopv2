import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyPaystackTransaction } from "@/lib/paystack";

export async function GET(request: NextRequest) {
  const reference = request.nextUrl.searchParams.get("reference");
  if (!reference) {
    return NextResponse.json({ error: "reference is required" }, { status: 400 });
  }

  const supabase = createAdminClient();

  try {
    const result = await verifyPaystackTransaction(reference);

    const { data: payment } = await supabase
      .from("payments")
      .select("*, booking:bookings(*)")
      .eq("paystack_reference", reference)
      .single();

    if (!payment) {
      return NextResponse.json({ error: "Payment record not found" }, { status: 404 });
    }

    // Idempotent: the Paystack webhook may have already reconciled this.
    if (payment.status === "pending") {
      // Never trust the gateway's word alone — the charged amount and
      // currency must match what we asked Paystack to collect.
      const amountMatches =
        result.amount === Math.round(Number(payment.amount) * 100);
      const currencyMatches = result.currency === payment.currency;
      const paid =
        result.status === "success" && amountMatches && currencyMatches;

      if (result.status === "success" && (!amountMatches || !currencyMatches)) {
        console.error(
          `Paystack amount/currency mismatch for ${reference}: ` +
            `expected ${payment.amount} ${payment.currency}, ` +
            `got ${result.amount} ${result.currency}`
        );
      }

      const newStatus = paid
        ? "success"
        : result.status === "abandoned"
          ? "abandoned"
          : "failed";

      await supabase
        .from("payments")
        .update({ status: newStatus, gateway_response: result })
        .eq("paystack_reference", reference);

      if (newStatus === "success") {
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
          .from("bookings")
          .update({ status: "cancelled" })
          .eq("id", payment.booking_id)
          .eq("status", "held");
      }
    }

    return NextResponse.json({ status: result.status, bookingId: payment.booking_id });
  } catch (error) {
    console.error("Payment verification failed", error);
    return NextResponse.json({ error: "Verification failed" }, { status: 502 });
  }
}
