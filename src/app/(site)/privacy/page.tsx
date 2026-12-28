import Link from "next/link";

export const metadata = {
  title: "Privacy policy | Savage Lifestyle Barber Shop",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 pb-32 pt-8 sm:px-6 sm:pb-16 sm:pt-12">
      <h1 className="font-display text-5xl leading-none text-text-on-dark sm:text-6xl">
        Privacy policy
      </h1>
      <p className="mt-3 text-sm text-text-muted-dark">
        Last updated: December 2026
      </p>

      <div className="mt-8 flex flex-col gap-6 text-[15px] leading-relaxed text-text-on-dark/90">
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-text-on-dark">
            Who we are
          </h2>
          <p className="text-text-muted-dark">
            Savage Lifestyle Barber Shop operates from JPJ4+F2 Ablekuma
            Fan-Milk, Accra, Ghana. This policy explains how we collect and use
            your information when you browse our app or book an appointment.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-text-on-dark">
            Information we collect
          </h2>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-text-muted-dark">
            <li>
              Booking details: your name, phone number, selected service, date,
              time, and payment preference.
            </li>
            <li>
              Account details: if you sign in with Google, we receive your name
              and email address so we can show your bookings and prefill forms.
            </li>
            <li>
              Payment records: if you pay online, we store the payment status
              and Paystack reference number. We do not store card numbers or
              mobile money PINs.
            </li>
            <li>
              Device storage: we remember whether you chose guest mode and keep
              your current booking draft in your browser until you finish or
              close the tab.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-text-on-dark">
            How we use your information
          </h2>
          <p className="text-text-muted-dark">
            We use your details only to manage your appointments, confirm
            payments, contact you about a booking, and show your booking history
            when signed in. We do not sell or rent your personal data.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-text-on-dark">
            Services that process data for us
          </h2>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-text-muted-dark">
            <li>Supabase stores booking records, services, and authentication.</li>
            <li>Google provides optional sign-in.</li>
            <li>Paystack processes online payments securely.</li>
            <li>
              WhatsApp is opened only when you tap to message the barber about a
              confirmed booking.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-text-on-dark">
            Your rights
          </h2>
          <p className="text-text-muted-dark">
            In line with Ghana&apos;s Data Protection Act, 2012 (Act 843), you
            may ask to access, correct, or delete personal information we hold
            about you by calling 0551051122 or 0546350848, or by messaging the
            shop on WhatsApp.
          </p>
        </section>

        <div className="border-t border-border-dark pt-5 text-sm">
          <Link
            href="/terms"
            className="text-accent-gold underline underline-offset-4 hover:text-accent-gold-hover"
          >
            Read Terms and data protection
          </Link>
        </div>
      </div>
    </main>
  );
}
