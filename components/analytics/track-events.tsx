"use client";
import { useEffect, useRef } from "react";
import { getConsent, trackBeginCheckout, trackPurchase, trackViewItem, type TrackItem } from "@/lib/analytics";

/** Product page view. */
export function TrackViewItem({ item }: { item: TrackItem }) {
  useEffect(() => {
    trackViewItem(item);
  }, [item.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** Checkout started – sent once per visit to the checkout page, when the cart has loaded. */
export function TrackBeginCheckout({ items, ready }: { items: TrackItem[]; ready: boolean }) {
  const sent = useRef(false);
  useEffect(() => {
    if (!ready || sent.current || !items.length) return;
    sent.current = true;
    trackBeginCheckout(items);
  }, [ready, items]);
  return null;
}

const SENT_KEY = "nce:tracked-purchases";
/** Paid order – sent once per order reference on this device, so reloading the confirmation page doesn't double-count. */
export function TrackPurchase({ reference, value, items }: { reference: string; value: number; items: TrackItem[] }) {
  useEffect(() => {
    if (getConsent() !== "granted") return;
    let sent: string[] = [];
    try {
      sent = JSON.parse(localStorage.getItem(SENT_KEY) ?? "[]");
    } catch {
      /* ignore */
    }
    if (sent.includes(reference)) return;
    trackPurchase(reference, value, items);
    try {
      localStorage.setItem(SENT_KEY, JSON.stringify([...sent, reference].slice(-20)));
    } catch {
      /* ignore */
    }
  }, [reference]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
