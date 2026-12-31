import { cn } from "@/lib/utils";

const STEPS = ["Service", "Time", "Details"];

export function BookingSteps({ current }: { current: number }) {
  return (
    <ol aria-label="Booking steps" className="grid grid-cols-3 gap-2">
      {STEPS.map((label, i) => (
        <li
          key={label}
          aria-current={i === current ? "step" : undefined}
          className={cn(
            "text-xs font-bold",
            i <= current ? "text-text-primary" : "text-text-muted"
          )}
        >
          <span
            className={cn(
              "mb-2 block h-1 rounded-full",
              i <= current ? "bg-accent" : "bg-border-strong"
            )}
            aria-hidden="true"
          />
          {i + 1}. {label}
        </li>
      ))}
    </ol>
  );
}
