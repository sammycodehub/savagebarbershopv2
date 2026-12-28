"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scissors } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { GoogleSignInButton } from "@/components/booking/GoogleSignInButton";
import { Button } from "@/components/ui/Button";

const GUEST_STORAGE_KEY = "savage_guest_mode";

type GateStage = "checking" | "welcome" | "signin" | "app";

export function FirstLaunchGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [stage, setStage] = useState<GateStage>("checking");

  useEffect(() => {
    // Only show first-launch onboarding on the root home screen.
    if (pathname !== "/") {
      return;
    }

    let cancelled = false;
    const minDelayDone = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 650);
    });
    const maxCap = window.setTimeout(() => {
      if (!cancelled) {
        try {
          const isGuest = window.localStorage.getItem(GUEST_STORAGE_KEY) === "1";
          setStage(isGuest ? "app" : "welcome");
        } catch {
          setStage("welcome");
        }
      }
    }, 1500);

    const checkSession = async () => {
      let isGuest = false;
      try {
        isGuest = window.localStorage.getItem(GUEST_STORAGE_KEY) === "1";
      } catch {
        isGuest = false;
      }

      if (isGuest) {
        await minDelayDone;
        if (!cancelled) setStage("app");
        return;
      }

      try {
        const supabase = createClient();
        const [{ data }] = await Promise.all([
          supabase.auth.getUser(),
          minDelayDone,
        ]);
        if (cancelled) return;
        setStage(data.user ? "app" : "welcome");
      } catch {
        await minDelayDone;
        if (!cancelled) setStage("welcome");
      }
    };

    void checkSession();

    return () => {
      cancelled = true;
      window.clearTimeout(maxCap);
    };
  }, [pathname]);

  const handleContinueAsGuest = () => {
    try {
      window.localStorage.setItem(GUEST_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors in private browsing.
    }
    setStage("app");
  };

  if (pathname !== "/" || stage === "app") {
    return <>{children}</>;
  }

  if (stage === "checking") {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg-canvas px-6"
        aria-label="Loading Savage Lifestyle Barber Shop"
      >
        <div className="animate-splash-mark flex flex-col items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-[var(--radius-card)] bg-accent text-accent-foreground">
            <Scissors size={30} aria-hidden="true" />
          </span>
          <span className="font-display text-2xl text-text-primary">
            Savage Lifestyle
          </span>
        </div>
      </div>
    );
  }

  if (stage === "welcome") {
    return (
      <div className="fixed inset-0 z-50 flex flex-col justify-end overflow-hidden bg-[#050505]">
        <Image
          src="/images/hero-barber.jpg"
          alt="Barber giving a close haircut at Savage Lifestyle Barber Shop"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-[#050505]/25"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-md flex-col gap-5 px-6 pb-[max(2.25rem,env(safe-area-inset-bottom))] pt-12">
          <div className="flex items-center gap-2.5 text-[#F7F4EC]">
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-input)] bg-accent text-accent-foreground">
              <Scissors size={18} aria-hidden="true" />
            </span>
            <span className="text-sm font-bold">Savage Lifestyle</span>
          </div>

          <h1 className="type-greeting text-[#F7F4EC]">
            Welcome to Savage Lifestyle.
          </h1>

          <p className="type-subtitle max-w-sm text-[#F7F4EC]/80">
            Walk in anytime or book your chair ahead. Pay online with Paystack
            or in person at the shop.
          </p>

          <Button
            size="lg"
            className="mt-2 w-full"
            onClick={() => setStage("signin")}
          >
            Get started
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end gap-8 bg-bg-canvas px-6 pb-[max(2.25rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))] sm:justify-center">
      <div className="mx-auto mb-auto flex w-full max-w-md items-center gap-2.5 text-text-primary sm:mb-0">
        <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-input)] bg-accent text-accent-foreground">
          <Scissors size={18} aria-hidden="true" />
        </span>
        <span className="text-sm font-bold">Savage Lifestyle</span>
      </div>

      <div className="card-elevated mx-auto flex w-full max-w-md flex-col gap-6 rounded-[var(--radius-card)] p-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="type-greeting text-text-primary">Sign in.</h1>
          <p className="type-subtitle text-text-muted">
            View your bookings and prefill your details, or browse as a guest.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <GoogleSignInButton redirectTo="/booking" />
          <Button
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={handleContinueAsGuest}
          >
            Continue as guest
          </Button>
        </div>

        <p className="text-center text-xs leading-relaxed text-text-muted">
          By continuing, you agree to our{" "}
          <Link
            href="/terms"
            className="text-text-primary underline underline-offset-4 hover:opacity-75"
          >
            Terms
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="text-text-primary underline underline-offset-4 hover:opacity-75"
          >
            Privacy policy
          </Link>
          .
        </p>
      </div>

      <div className="mx-auto w-full max-w-md text-center">
        <button
          type="button"
          onClick={() => setStage("welcome")}
          className="min-h-11 px-4 text-sm font-medium text-text-muted transition-colors hover:text-text-primary"
        >
          Back
        </button>
      </div>
    </div>
  );
}
