import Link from "next/link";
import { MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import type { OperatingHours } from "@/types";
import { DAY_LABELS, formatTime12Hour } from "@/lib/utils";

const PHONES = [
  { display: "0551051122", tel: "+233551051122" },
  { display: "0546350848", tel: "+233546350848" },
] as const;

const WHATSAPP_CHAT = "https://wa.me/233551051122";
const MAPS_SEARCH =
  "https://www.google.com/maps/search/?api=1&query=5.631431862735625%2C-0.2949827988331736";
const MAPS_EMBED =
  "https://www.google.com/maps?q=5.631431862735625%2C-0.2949827988331736&output=embed";

export function SiteFooter({ hours = [] }: { hours?: OperatingHours[] }) {
  const sortedHours = hours
    .slice()
    .sort((a, b) => a.day_of_week - b.day_of_week);

  return (
    <footer className="border-t border-border-subtle bg-bg-surface pb-[max(7.5rem,calc(env(safe-area-inset-bottom)+6.5rem))] sm:pb-12">
      <div className="mx-auto flex max-w-2xl flex-col gap-6 px-5 py-10 sm:px-6 lg:max-w-5xl">
        <div>
          <p className="font-display text-2xl leading-tight text-text-primary">
            Savage Lifestyle Barber Shop
          </p>
          <p className="type-subtitle mt-1 text-text-muted">
            Walk-ins welcome. Book ahead to lock your time.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:max-w-md">
          <a
            href={`tel:${PHONES[0].tel}`}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-accent px-3 text-sm font-bold text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            <Phone size={16} className="shrink-0" aria-hidden="true" />
            Call
          </a>
          <a
            href={WHATSAPP_CHAT}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-border-strong bg-bg-canvas px-3 text-sm font-bold text-text-primary transition-colors hover:bg-bg-surface-hover"
          >
            <MessageCircle size={16} className="shrink-0" aria-hidden="true" />
            WhatsApp
          </a>
          <a
            href={MAPS_SEARCH}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-border-strong bg-bg-canvas px-3 text-sm font-bold text-text-primary transition-colors hover:bg-bg-surface-hover"
          >
            <Navigation size={16} className="shrink-0" aria-hidden="true" />
            Directions
          </a>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-3 text-sm text-text-primary">
            <div className="flex items-start gap-2">
              <MapPin
                size={16}
                className="mt-0.5 shrink-0 text-text-muted"
                aria-hidden="true"
              />
              <span>JPJ4+F2 Ablekuma Fan-Milk, Ghana</span>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-text-muted">
              {PHONES.map((phone) => (
                <a
                  key={phone.tel}
                  href={`tel:${phone.tel}`}
                  className="inline-flex min-h-11 items-center tabular-nums hover:text-text-primary"
                >
                  {phone.display}
                </a>
              ))}
            </div>

            {sortedHours.length > 0 && (
              <div className="grid gap-1.5 border-t border-border-subtle pt-3 text-xs text-text-muted">
                {sortedHours.map((h) => (
                  <div key={h.id} className="flex max-w-xs justify-between gap-4">
                    <span>{DAY_LABELS[h.day_of_week]}</span>
                    <span className="tabular-nums text-text-primary">
                      {h.is_closed
                        ? "Closed"
                        : `${formatTime12Hour(h.open_time)} to ${formatTime12Hour(h.close_time)}`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <iframe
            title="Map of JPJ4+F2 Ablekuma Fan-Milk, Ghana"
            src={MAPS_EMBED}
            className="h-36 w-full rounded-[var(--radius-card)] border border-border-subtle"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-5 text-xs text-text-muted">
          <span>Savage Lifestyle Barber Shop, Accra</span>
          <div className="flex items-center gap-4">
            <Link
              href="/privacy"
              className="inline-flex min-h-11 items-center hover:text-text-primary"
            >
              Privacy policy
            </Link>
            <Link
              href="/terms"
              className="inline-flex min-h-11 items-center hover:text-text-primary"
            >
              Terms and data protection
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
