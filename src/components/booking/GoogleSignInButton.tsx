"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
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

type CredentialHandler = (response: { credential: string }) => void;

// Google Identity Services is a page-level singleton: initialize() must run
// once, and the nonce must stay stable for the page's lifetime so it matches
// the `nonce` claim inside the ID token Supabase verifies.
let gisInitialized = false;
let scriptRequested = false;
let pageNonce = "";
let hashedNonce = "";
let activeHandler: CredentialHandler | null = null;

function generateNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value)
  );
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function ensureGoogleIdentity() {
  if (!CLIENT_ID) return;

  pageNonce = pageNonce || generateNonce();
  hashedNonce = hashedNonce || (await sha256Hex(pageNonce));

  const init = () => {
    const gis = window.google?.accounts?.id;
    if (!gis || gisInitialized) return;
    gisInitialized = true;
    gis.initialize({
      client_id: CLIENT_ID,
      // Supabase's GoTrue hashes the nonce we pass to signInWithIdToken and
      // compares it to this claim — so Google must receive the SHA-256 hex
      // hash while Supabase receives the raw nonce.
      nonce: hashedNonce,
      callback: (response) => activeHandler?.(response),
      ux_mode: "popup",
    });
  };

  if (window.google?.accounts?.id) {
    init();
    return;
  }

  if (!scriptRequested) {
    scriptRequested = true;
    const script = document.createElement("script");
    script.src = GIS_SRC;
    script.async = true;
    script.defer = true;
    script.onload = init;
    document.head.appendChild(script);
  }
}

function subscribePrefersDark(callback: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getPrefersDarkSnapshot() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getPrefersDarkServerSnapshot() {
  return true;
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
  const [failed, setFailed] = useState(!CLIENT_ID);
  const isDark = useSyncExternalStore(
    subscribePrefersDark,
    getPrefersDarkSnapshot,
    getPrefersDarkServerSnapshot
  );

  useEffect(() => {
    if (!CLIENT_ID) {
      return;
    }

    const handleCredential = async (response: { credential: string }) => {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithIdToken({
        provider: "google",
        token: response.credential,
        nonce: pageNonce,
      });
      if (error) {
        console.error("Google sign-in failed:", error);
        setFailed(true);
        return;
      }
      router.push(redirectTo);
      router.refresh();
    };

    void ensureGoogleIdentity();
    activeHandler = handleCredential;

    const render = () => {
      const gis = window.google?.accounts?.id;
      if (!gis || !containerRef.current) return;
      containerRef.current.innerHTML = "";
      gis.renderButton(containerRef.current, {
        theme: isDark ? "filled_black" : "outline",
        size: compact ? "medium" : "large",
        shape: "pill",
        text: "continue_with",
        width: compact ? 220 : 300,
      });
    };

    render();
    // If the GIS script was still loading, render once it arrives.
    const interval = window.setInterval(() => {
      if (window.google?.accounts?.id && gisInitialized) {
        render();
        window.clearInterval(interval);
      }
    }, 100);
    const timeout = window.setTimeout(() => window.clearInterval(interval), 10000);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
      if (activeHandler === handleCredential) activeHandler = null;
    };
  }, [redirectTo, compact, router, isDark]);

  if (failed) {
    return (
      <p className="text-center text-sm text-status-error">
        Google sign-in is unavailable right now. Please try again later.
      </p>
    );
  }

  return (
    <div
      className="flex min-h-11 items-center justify-center rounded-full"
      style={{ colorScheme: isDark ? "dark" : "light" }}
    >
      <div ref={containerRef} className="flex justify-center" />
    </div>
  );
}
