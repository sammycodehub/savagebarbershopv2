"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            nonce?: string;
            callback: (response: { credential: string }) => void;
            ux_mode?: "popup" | "redirect";
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: Record<string, unknown>
          ) => void;
        };
      };
    };
  }
}

const GIS_SRC = "https://accounts.google.com/gsi/client";
const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

function generateNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function GoogleSignInButton({
  redirectTo,
  compact = false,
}: {
  redirectTo: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const nonceRef = useRef<string>("");
  const [failed, setFailed] = useState(false);

  const handleCredential = useCallback(
    async (response: { credential: string }) => {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithIdToken({
        provider: "google",
        token: response.credential,
        nonce: nonceRef.current,
      });
      if (error) {
        console.error("Google sign-in failed:", error);
        setFailed(true);
        return;
      }
      router.push(redirectTo);
      router.refresh();
    },
    [redirectTo, router]
  );

  useEffect(() => {
    if (!CLIENT_ID) {
      console.warn("NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set");
      setFailed(true);
      return;
    }

    nonceRef.current = generateNonce();

    const init = () => {
      const gis = window.google?.accounts?.id;
      if (!gis || !containerRef.current) return;
      gis.initialize({
        client_id: CLIENT_ID,
        nonce: nonceRef.current,
        callback: handleCredential,
        ux_mode: "popup",
      });
      gis.renderButton(containerRef.current, {
        theme: "outline",
        size: compact ? "small" : "large",
        shape: "pill",
        text: "signin_with",
        width: compact ? 160 : 320,
      });
    };

    if (window.google?.accounts?.id) {
      init();
      return;
    }

    const script = document.createElement("script");
    script.src = GIS_SRC;
    script.async = true;
    script.defer = true;
    script.onload = init;
    document.head.appendChild(script);
  }, [handleCredential, compact]);

  if (failed) {
    return (
      <p className="text-sm text-red-400">
        Google sign-in is unavailable right now. Please try again later.
      </p>
    );
  }

  return <div ref={containerRef} className="flex justify-center" />;
}
