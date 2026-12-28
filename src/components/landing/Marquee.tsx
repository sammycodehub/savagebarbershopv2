const ITEMS = [
  "Book online",
  "Pay securely with Paystack",
  "Walk-ins welcome",
  "WhatsApp confirmations",
  "Premium cuts, zero wait",
];

export function Marquee() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="overflow-hidden border-y border-savage-gold/25 bg-savage-gold py-3">
      <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
        {[0, 1].map((half) => (
          <div key={half} className="flex items-center gap-8" aria-hidden={half === 1}>
            {row.map((item, i) => (
              <span
                key={`${half}-${i}`}
                className="font-display flex items-center gap-8 text-2xl tracking-wide text-void-black"
              >
                {item}
                <span className="text-void-black/50" aria-hidden="true">
                  ✦
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
