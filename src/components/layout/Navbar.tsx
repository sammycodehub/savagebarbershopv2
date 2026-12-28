import Link from "next/link";
import { Scissors } from "lucide-react";
import { NavAuthControl } from "./NavAuthControl";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-slate/60 bg-void-black/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        <Link href="/" className="flex items-center gap-2.5 text-neon-silver">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-savage-gold/40 bg-savage-gold/10">
            <Scissors size={16} className="text-savage-gold" />
          </span>
          <span className="font-display text-2xl tracking-wide">
            SAVAGE<span className="text-savage-gold">/</span>LIFESTYLE
          </span>
        </Link>

        <nav className="flex items-center gap-5">
          <Link
            href="/#services"
            className="hidden font-mono text-xs uppercase tracking-widest text-muted-gray transition-colors hover:text-neon-silver sm:inline"
          >
            Services
          </Link>
          <Link
            href="/#gallery"
            className="hidden font-mono text-xs uppercase tracking-widest text-muted-gray transition-colors hover:text-neon-silver sm:inline"
          >
            Gallery
          </Link>
          <Link
            href="/booking"
            className="hidden rounded-full border border-savage-gold/50 px-5 py-2 font-mono text-xs font-semibold uppercase tracking-widest text-savage-gold transition-all hover:bg-savage-gold hover:text-void-black sm:inline"
          >
            Book now
          </Link>
          <NavAuthControl />
        </nav>
      </div>
    </header>
  );
}
