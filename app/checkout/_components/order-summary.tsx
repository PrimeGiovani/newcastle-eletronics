import Image from "next/image";
import type { useStore } from "@/components/cart/store";
import {
  DELIVERY_QUOTE_PROMISE,
  DELIVERY_TIME_NOTE,
  FREE_DELIVERY_TIME_NOTE,
  FREE_SHIPPING_THRESHOLD,
  shippingLabel,
  type DeliveryMethod,
  type shippingQuote,
} from "@/lib/nigeria";
import { formatNaira } from "@/lib/utils";
import type { AppliedCoupon } from "./types";

type Props = {
  cart: ReturnType<typeof useStore>["cart"];
  subtotal: number;
  coupon: AppliedCoupon;
  ship: ReturnType<typeof shippingQuote>;
  method: DeliveryMethod;
  payment: "paystack" | "in_store";
  total: number;
};

export function OrderSummary({ cart, subtotal, coupon, ship, method, payment, total }: Props) {
  return (
    <aside className="h-fit rounded-[28px] bg-white p-6 shadow-card dark:bg-card lg:sticky lg:top-36" aria-label="Order summary">
      <h2 className="text-lg font-semibold">Order summary</h2>
      <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto">
        {cart.map((l) => (
          <li key={l.id} className="flex gap-3 text-sm">
            <span className="relative">
              <Image src={l.image} alt="" width={56} height={56} className="h-14 w-14 rounded-xl object-cover" />
              <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-charcoal text-[10px] font-semibold text-white">
                {l.quantity}
              </span>
            </span>
            <span className="line-clamp-2 flex-1">{l.name}</span>
            <b>{formatNaira(l.price * l.quantity)}</b>
          </li>
        ))}
      </ul>
      <dl className="mt-5 space-y-2 border-t pt-4 text-sm">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd>{formatNaira(subtotal)}</dd>
        </div>
        {coupon && coupon.discount > 0 && (
          <div className="flex justify-between text-emerald-600">
            <dt>Coupon {coupon.code}</dt>
            <dd>-{formatNaira(coupon.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt>Shipping</dt>
          <dd>{shippingLabel(ship, method)}</dd>
        </div>
        <div className="flex justify-between border-t pt-3 text-base font-semibold">
          <dt>{method === "pickup" && payment === "in_store" ? "Total to pay at showroom" : "Total to pay now"}</dt>
          <dd>{formatNaira(total)}</dd>
        </div>
      </dl>
      {method === "standard" && (
        <p className="mt-3 text-xs text-muted-foreground">
          {ship.arrangeLater ? (
            <>
              Free delivery anywhere in Nigeria on orders of {formatNaira(FREE_SHIPPING_THRESHOLD)}+. {DELIVERY_QUOTE_PROMISE}{" "}
              {DELIVERY_TIME_NOTE}
            </>
          ) : (
            FREE_DELIVERY_TIME_NOTE
          )}
        </p>
      )}
      <p className="mt-3 text-xs text-muted-foreground">Final prices and stock are verified on our server before payment.</p>
    </aside>
  );
}
