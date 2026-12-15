import type { Dispatch, SetStateAction } from "react";
import { Info, Store, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/input";
import {
  DELIVERY_METHODS,
  DELIVERY_TIME_NOTE,
  FREE_DELIVERY_TIME_NOTE,
  FREE_SHIPPING_THRESHOLD,
  shippingLabel,
  shippingQuote,
  type DeliveryMethod,
} from "@/lib/nigeria";
import { cn, formatNaira } from "@/lib/utils";
import type { Customer } from "./types";

type Props = {
  onSubmit: (e: React.FormEvent) => void;
  method: DeliveryMethod;
  setMethod: (m: DeliveryMethod) => void;
  subtotal: number;
  ship: ReturnType<typeof shippingQuote>;
  customer: Customer;
  notes: string;
  setNotes: Dispatch<SetStateAction<string>>;
};

export function DeliveryStep({ onSubmit: next, method, setMethod, subtotal, ship, customer, notes, setNotes }: Props) {
  return (
    <form onSubmit={next} className="space-y-4">
      <h2 className="text-xl font-semibold">How would you like to get your order?</h2>
      <fieldset className="space-y-3">
        <legend className="sr-only">Delivery method</legend>
        {(Object.keys(DELIVERY_METHODS) as DeliveryMethod[]).map((m) => {
          const q = shippingQuote(subtotal, m);
          const Icon = m === "pickup" ? Store : Truck;
          return (
            <label
              key={m}
              className={cn(
                "flex cursor-pointer items-start gap-4 rounded-2xl border p-4",
                method === m && "border-electric ring-2 ring-electric/20",
              )}
            >
              <input
                type="radio"
                name="method"
                checked={method === m}
                onChange={() => setMethod(m)}
                className="mt-1 h-4 w-4 accent-electric"
              />
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-electric" />
              <span className="flex-1">
                <b className="block">{DELIVERY_METHODS[m].label}</b>
                <span className="text-sm text-muted-foreground">{DELIVERY_METHODS[m].note}</span>
              </span>
              <b className="shrink-0">{shippingLabel(q, m)}</b>
            </label>
          );
        })}
      </fieldset>
      {method === "standard" && (
        <p className="flex gap-3 rounded-2xl bg-electric-50 p-4 text-sm dark:bg-electric/10">
          <Info className="h-5 w-5 shrink-0 text-electric" />
          {ship.arrangeLater ? (
            <span>
              Free delivery anywhere in Nigeria on orders of {formatNaira(FREE_SHIPPING_THRESHOLD)} and above (add{" "}
              {formatNaira(FREE_SHIPPING_THRESHOLD - subtotal)} more). Otherwise delivery isn&apos;t included in this price: we&apos;ll send
              a delivery quote to {customer.phone || "your phone"} on WhatsApp within 2 business hours of your order. You can accept it,
              switch to free pickup, or cancel for a full refund. {DELIVERY_TIME_NOTE}
            </span>
          ) : (
            <span>Delivery is free for this order, anywhere in Nigeria. {FREE_DELIVERY_TIME_NOTE}</span>
          )}
        </p>
      )}
      <Field label="Order notes (optional)">
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={500}
          placeholder="Preferred delivery/pickup time, gate code…"
          className="mt-1.5"
        />
      </Field>
      <Button type="submit" size="lg" className="w-full">
        {method === "pickup" ? "Continue to payment" : "Continue to shipping address"}
      </Button>
    </form>
  );
}
