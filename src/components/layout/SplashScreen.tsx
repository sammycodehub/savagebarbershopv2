"use client";

import { useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";

/**
 * Brief brand screen when the app is opened on the home page. It fades out
 * with CSS, so the page underneath never waits on JavaScript or sign-in.
 * To use your own logo, replace public/images/splash-logo.svg.
 */
export function SplashScreen() {
  const pathname = usePathname();
  // Decided once per full load, so going back to Home does not replay it.
  const [show] = useState(() => pathname === "/");

  if (!show) return null;

  return (
    <div
      className="splash-screen fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-[#050505] px-6"
      aria-hidden="true"
    >
      <Image src="/images/splash-logo.svg" alt="" width={96} height={96} priority unoptimized />
      <p className="font-display text-3xl text-[#F7F4EC]">Savage Lifestyle</p>
    </div>
  );
}
