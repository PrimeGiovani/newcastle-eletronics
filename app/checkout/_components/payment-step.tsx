import type { Dispatch, SetStateAction } from "react";
import Link from "next/link";
import { Loader2, Lock, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/config";
import { normalizePhone, type DeliveryMethod, type shippingQuote } from "@/lib/nigeria";
import { IN_STORE_HOLD_DAYS } from "@/lib/types";
import { cn, formatNaira } from "@/lib/utils";
import type { Addr, Customer } from "./types";

type Props = {
  customer: Customer;
  addr: Addr;
  method: DeliveryMethod;
  setMethod: Dispatch<SetStateAction<DeliveryMethod>>;
  payment: "paystack" | "in_store";
  setPayment: Dispatch<SetStateAction<"paystack" | "in_store">>;
  ship: ReturnType<typeof shippingQuote>;
  error: string;
  paying: boolean;
  pay: () => void;
  total: number;
};

export function PaymentStep({ customer, addr, method, setMethod, payment, setPayment, ship, error, paying, pay, total }: Props) {
  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold">Review & pay</h2>
      <dl className="grid gap-4 rounded-2xl bg-cloud p-5 text-sm dark:bg-muted sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Contact</dt>
          <dd className="font-medium">
            {customer.fullName}
            <br />
            {customer.email}
            <br />
            {normalizePhone(customer.phone) ?? customer.phone}
          </dd>
        </div>
        {method === "pickup" ? (
          <div>
            <dt className="text-muted-foreground">Pickup</dt>
            <dd className="font-medium">
              Newcastle showroom
              <br />
              {site.addressLine}
            </dd>
          </div>
        ) : (
          <div>
            <dt className="text-muted-foreground">Ship to</dt>
            <dd className="font-medium">
              {addr.fullName}, {addr.line1}
              {addr.line2 && `, ${addr.line2}`}
              <br />
              {addr.city}, {addr.lga}, {addr.state}
            </dd>
          </div>
        )}
        <div className="sm:col-span-2">
          <dt className="text-muted-foreground">Shipping</dt>
          <dd className="font-medium">
            {method === "pickup"
              ? "Free showroom pickup – we'll call when it's ready"
              : ship.free
                ? "Free delivery – confirmed on WhatsApp within 2 business hours (Lagos: 1–2 business days after)"
                : "WhatsApp quote within 2 business hours (Lagos: delivered 1–2 business days after the quote)"}
          </dd>
        </div>
      </dl>
      <fieldset className="space-y-3">
        <legend className="mb-2 font-semibold">How would you like to pay?</legend>
        <label
          className={cn(
            "flex cursor-pointer items-start gap-4 rounded-2xl border p-4",
            (payment === "paystack" || method !== "pickup") && "border-electric ring-2 ring-electric/20",
          )}
        >
          <input
            type="radio"
            name="payment"
            checked={payment === "paystack" || method !== "pickup"}
            onChange={() => setPayment("paystack")}
            className="mt-1 h-4 w-4 accent-electric"
          />
          <span className="flex-1">
            <b className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-emerald-600" />
              Pay now with Paystack
            </b>
            <span className="mt-1 block text-sm text-muted-foreground">You'll be redirected to Paystack to pay securely with:</span>
            <span className="mt-2 flex flex-wrap gap-2 text-xs font-medium">
              {["Debit/Credit card", "Bank transfer", "USSD", "Mobile money", "QR", "Bank account"].map((c) => (
                <span key={c} className="rounded-full bg-muted px-3 py-1">
                  {c}
                </span>
              ))}
            </span>
          </span>
        </label>
        <label
          className={cn(
            "flex items-start gap-4 rounded-2xl border p-4",
            method === "pickup" ? "cursor-pointer" : "opacity-60",
            method === "pickup" && payment === "in_store" && "border-electric ring-2 ring-electric/20",
          )}
        >
          <input
            type="radio"
            name="payment"
            disabled={method !== "pickup"}
            checked={method === "pickup" && payment === "in_store"}
            onChange={() => setPayment("in_store")}
            className="mt-1 h-4 w-4 accent-electric"
          />
          <span className="flex-1">
            <b className="flex items-center gap-2">
              <Store className="h-4 w-4 text-electric" />
              Pay at our showroom
            </b>
            <span className="mt-1 block text-sm text-muted-foreground">
              {method === "pickup" ? (
                `We'll reserve your items for ${IN_STORE_HOLD_DAYS} days. Pay by cash, POS or transfer when you collect at ${site.addressLine}.`
              ) : (
                <>
                  Only available with showroom pickup.{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMethod("pickup");
                      setPayment("in_store");
                    }}
                    className="font-medium text-electric underline"
                  >
                    Switch to pickup
                  </button>
                </>
              )}
            </span>
          </span>
        </label>
      </fieldset>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-destructive dark:bg-red-950/30">
          {error}
        </p>
      )}
      <Button size="lg" variant="accent" className="w-full" onClick={pay} disabled={paying}>
        {paying ? <Loader2 className="animate-spin" /> : method === "pickup" && payment === "in_store" ? <Store /> : <Lock />}
        {method === "pickup" && payment === "in_store"
          ? `Reserve order – pay ${formatNaira(total)} at the showroom`
          : `Pay ${formatNaira(total)}`}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        By placing your order you agree to our terms and our{" "}
        <Link href="/about#policies" className="underline">
          7-day swap policy
        </Link>
        . Installation isn't included – ask us if you'd like a recommended installer (you pay them directly).
      </p>
    </div>
  );
}
