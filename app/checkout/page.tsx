"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/components/cart/store";
import { buttonVariants } from "@/components/ui/button";
import { LGAS, shippingQuote, type DeliveryMethod } from "@/lib/nigeria";
import { features } from "@/lib/config";
import { AddressStep } from "./_components/address-step";
import { CustomerStep } from "./_components/customer-step";
import { DeliveryStep } from "./_components/delivery-step";
import { OrderSummary } from "./_components/order-summary";
import { PaymentStep } from "./_components/payment-step";
import { StepIndicator } from "./_components/step-indicator";
import { emptyAddr, type Addr, type AppliedCoupon, type Customer } from "./_components/types";
import { TrackBeginCheckout } from "@/components/analytics/track-events";

export default function CheckoutPage() {
  const { cart, subtotal, ready } = useStore();
  const [step, setStep] = useState(0);
  const [customer, setCustomer] = useState<Customer>({ email: "", fullName: "", phone: "" });
  const [addr, setAddr] = useState<Addr>(emptyAddr);
  const [saved, setSaved] = useState<Addr[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [saveAddress, setSaveAddress] = useState(true);
  const [method, setMethod] = useState<DeliveryMethod>("standard");
  const [payment, setPayment] = useState<"paystack" | "in_store">("paystack");
  const [coupon, setCoupon] = useState<AppliedCoupon>(null);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);

  // Account checkout: prefill from profile + saved addresses
  useEffect(() => {
    if (features.customerAccounts)
      fetch("/api/account/addresses")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!d) return;
          setSignedIn(true);
          setSaved(d.addresses ?? []);
          setCustomer((c) => ({
            email: c.email || d.email || "",
            fullName: c.fullName || d.fullName || "",
            phone: c.phone || d.phone || "",
          }));
          if (d.addresses?.[0]) setAddr(d.addresses[0]);
        })
        .catch(() => {});
    const code = sessionStorage.getItem("nce:coupon");
    if (code) setCoupon({ code, discount: 0 });
  }, []);

  useEffect(() => {
    if (!coupon?.code || !subtotal) return;
    fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: coupon.code, subtotal }),
    }).then(async (r) => {
      const j = await r.json();
      setCoupon(r.ok ? { code: j.code, discount: j.discount } : null);
    });
  }, [subtotal, coupon?.code]);

  // The delivery state is only chosen on the address step (it defaults to Lagos), so don't promise free delivery before then
  const ship = shippingQuote(subtotal, method, step >= 2 ? addr.state : undefined);
  const total = subtotal - (coupon?.discount ?? 0) + ship.fee;
  const lgas = LGAS[addr.state];

  // Abandoned-cart capture once we have an email
  const cartKey = useMemo(() => cart.map((l) => `${l.id}:${l.quantity}`).join(","), [cart]);
  useEffect(() => {
    if (!customer.email.includes("@") || !cart.length) return;
    const t = setTimeout(
      () =>
        fetch("/api/cart/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: customer.email,
            items: cart.map((l) => ({ id: l.id, name: l.name, quantity: l.quantity, price: l.price })),
            subtotal,
          }),
        }).catch(() => {}),
      1500,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer.email, cartKey]);

  const go = (n: number) => {
    setError("");
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  // Pickup orders skip the address step
  const next = (e: React.FormEvent) => {
    e.preventDefault();
    go(step === 1 && method === "pickup" ? 3 : step + 1);
  };

  async function pay() {
    setError("");
    setPaying(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          deliveryMethod: method,
          paymentMethod: method === "pickup" ? payment : "paystack",
          shipping: method === "standard" ? addr : undefined,
          couponCode: coupon?.code,
          saveAddress: signedIn && saveAddress && !addr.id && method === "standard",
          notes,
          items: cart.map((l) => ({ productId: l.id, quantity: l.quantity })),
        }),
      });
      // A proxy/CDN error page (HTML) must not surface as "Unexpected token '<'" – show a clear message instead
      const j = await res.json().catch(() => ({
        error:
          "We couldn't start the payment just now. Please try again in a few minutes, choose Pay at our showroom, or order on WhatsApp.",
      }));
      if (!res.ok) throw new Error(j.error ?? "Could not start payment");
      sessionStorage.removeItem("nce:coupon");
      window.location.href = j.inStore ? j.redirect : j.authorizationUrl; // Paystack hosted checkout (card, transfer, USSD, QR, mobile money)
    } catch (e) {
      setError((e as Error).message);
      setPaying(false);
    }
  }

  if (!ready) return <div className="container py-20" aria-busy="true" />;
  if (!cart.length)
    return (
      <section className="container py-20 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <Link href="/shop" className={buttonVariants({ className: "mt-6" })}>
          Continue shopping
        </Link>
      </section>
    );

  return (
    <section className="container py-8">
      <h1 className="sr-only">Checkout</h1>
      <TrackBeginCheckout
        ready={ready}
        items={cart.map((l) => ({ id: l.id, name: l.name, price: l.price, brand: l.brand, quantity: l.quantity }))}
      />
      <StepIndicator step={step} method={method} go={go} />

      <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="rounded-[28px] bg-white p-5 shadow-card dark:bg-card sm:p-8">
          {step === 0 && (
            <CustomerStep onSubmit={next} customer={customer} setCustomer={setCustomer} addr={addr} setAddr={setAddr} signedIn={signedIn} />
          )}
          {step === 1 && (
            <DeliveryStep
              onSubmit={next}
              method={method}
              setMethod={setMethod}
              subtotal={subtotal}
              ship={ship}
              customer={customer}
              notes={notes}
              setNotes={setNotes}
            />
          )}
          {step === 2 && (
            <AddressStep
              onSubmit={next}
              saved={saved}
              addr={addr}
              setAddr={setAddr}
              customer={customer}
              lgas={lgas}
              signedIn={signedIn}
              saveAddress={saveAddress}
              setSaveAddress={setSaveAddress}
            />
          )}
          {step === 3 && (
            <PaymentStep
              customer={customer}
              addr={addr}
              method={method}
              setMethod={setMethod}
              payment={payment}
              setPayment={setPayment}
              ship={ship}
              error={error}
              paying={paying}
              pay={pay}
              total={total}
            />
          )}
        </div>

        <OrderSummary cart={cart} subtotal={subtotal} coupon={coupon} ship={ship} method={method} payment={payment} total={total} />
      </div>
    </section>
  );
}
