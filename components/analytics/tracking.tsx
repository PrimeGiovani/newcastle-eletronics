"use client";
import Script from "next/script";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CONSENT_EVENT, GA_ID, getConsent, initTracking, setConsent, trackLead, trackPageView, type Consent } from "@/lib/analytics";

function useConsent() {
  const [consent, setState] = useState<Consent | null | undefined>(undefined); // undefined = not read yet (server render)
  useEffect(() => {
    const read = () => setState(getConsent());
    read();
    window.addEventListener(CONSENT_EVENT, read);
    return () => window.removeEventListener(CONSENT_EVENT, read);
  }, []);
  return consent;
}

/** Sends a page view on first load and on every client-side navigation. */
function RouteTracker() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  useEffect(() => {
    trackPageView(pathname);
  }, [pathname, search]);
  return null;
}

/** Counts taps on any WhatsApp link (product enquiries, the floating widget, support) as a lead. */
function WhatsAppClicks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (a && /(^https?:\/\/)?(wa\.me|api\.whatsapp\.com)\//.test(a.href.replace(/^https?:\/\//, ""))) trackLead("whatsapp");
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}

/** Loads Google Analytics 4 and the Meta Pixel – only after the visitor accepts analytics cookies. */
export function Tracking() {
  const consent = useConsent();
  const granted = consent === "granted";
  if (granted) initTracking();
  return (
    <>
      {granted && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script src="https://connect.facebook.net/en_US/fbevents.js" strategy="afterInteractive" />
          <Suspense fallback={null}>
            <RouteTracker />
          </Suspense>
          <WhatsAppClicks />
        </>
      )}
      {consent === null && <CookieBanner />}
    </>
  );
}

function CookieBanner() {
  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-50 max-w-sm rounded-2xl border bg-background p-4 text-sm shadow-lg"
    >
      <p>
        We use cookies (Google Analytics and Meta) to see how our store is used and to improve our adverts.{" "}
        <Link href="/privacy#cookies" className="text-electric hover:underline">
          Privacy policy
        </Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => setConsent("granted")}
          className="h-9 rounded-full bg-ink px-4 font-medium text-white dark:bg-white dark:text-ink"
        >
          Accept
        </button>
        <button type="button" onClick={() => setConsent("denied")} className="h-9 rounded-full border px-4 font-medium">
          Decline
        </button>
      </div>
    </div>
  );
}

/** Footer link that clears the saved choice so the banner shows again. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => setConsent(null)}>
      Cookie settings
    </button>
  );
}
