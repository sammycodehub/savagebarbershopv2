import Link from "next/link";

export const metadata = {
  title: "Terms and data protection | Savage Lifestyle Barber Shop",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 pb-32 pt-8 sm:px-6 sm:pb-16 sm:pt-12">
      <h1 className="font-display text-5xl leading-none text-text-on-dark sm:text-6xl">
        Terms and data protection
      </h1>
      <p className="mt-3 text-sm text-text-muted-dark">
        Last updated: December 2026
      </p>

      <div className="mt-8 flex flex-col gap-6 text-[15px] leading-relaxed text-text-on-dark/90">
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-text-on-dark">
            Appointments and walk-ins
          </h2>
          <p className="text-text-muted-dark">
            Savage Lifestyle Barber Shop welcomes both walk-in customers and
            online appointments during opening hours. Booking ahead reserves a
            time slot for your chosen service.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-text-on-dark">
            Slot holds and checkout
          </h2>
          <p className="text-text-muted-dark">
            When you continue to checkout, your selected slot is held for 10
            minutes. If checkout is not completed before the timer expires, the
            slot is released so other customers can book it.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-text-on-dark">
            Payments
          </h2>
          <p className="text-text-muted-dark">
            All prices are listed in Ghana cedis (GH₵). You can choose to pay in
            person at the shop or pay online through Paystack. Online payments
            are verified before a booking is marked confirmed.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-text-on-dark">
            Changes and cancellations
          </h2>
          <p className="text-text-muted-dark">
            If you need to reschedule or cannot make your appointment, contact
            the shop as early as possible on 0551051122 or 0546350848, or via
            WhatsApp.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-text-on-dark">
            Data protection
          </h2>
          <p className="text-text-muted-dark">
            We keep access to customer bookings restricted to authorized shop
            staff and communicate over encrypted HTTPS connections. Sensitive
            payment credentials are handled solely by Paystack and never pass
            through our database.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-text-on-dark">
            Contact
          </h2>
          <p className="text-text-muted-dark">
            Questions about these terms or your data can be directed to
            Savage Lifestyle Barber Shop, JPJ4+F2 Ablekuma Fan-Milk, Accra, or
            by calling 0551051122 / 0546350848.
          </p>
        </section>

        <div className="border-t border-border-dark pt-5 text-sm">
          <Link
            href="/privacy"
            className="text-accent-gold underline underline-offset-4 hover:text-accent-gold-hover"
          >
            Read Privacy policy
          </Link>
        </div>
      </div>
    </main>
  );
}
