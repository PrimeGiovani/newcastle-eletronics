import type { Dispatch, SetStateAction } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { features } from "@/lib/config";
import { PHONE_HINT, PHONE_PATTERN } from "@/lib/nigeria";
import type { Addr, Customer } from "./types";

type Props = {
  onSubmit: (e: React.FormEvent) => void;
  customer: Customer;
  setCustomer: Dispatch<SetStateAction<Customer>>;
  addr: Addr;
  setAddr: Dispatch<SetStateAction<Addr>>;
  signedIn: boolean;
};

export function CustomerStep({ onSubmit: next, customer, setCustomer, addr, setAddr, signedIn }: Props) {
  return (
    <form onSubmit={next} className="grid gap-4 sm:grid-cols-2">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
        <h2 className="text-xl font-semibold">Customer information</h2>
        {!signedIn && features.customerAccounts && (
          <p className="text-sm text-muted-foreground">
            Have an account?{" "}
            <Link href="/auth/login?next=/checkout" className="font-semibold text-electric">
              Sign in
            </Link>{" "}
            · or continue as guest
          </p>
        )}
      </div>
      <div className="sm:col-span-2">
        <Field label="Email address *">
          <Input
            type="email"
            required
            autoComplete="email"
            value={customer.email}
            onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
            className="mt-1.5"
          />
        </Field>
      </div>
      <Field label="Full name *">
        <Input
          required
          minLength={2}
          autoComplete="name"
          value={customer.fullName}
          onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
          className="mt-1.5"
        />
      </Field>
      <Field label="Phone number *" hint={`We'll call to confirm delivery or pickup. ${PHONE_HINT}`}>
        <Input
          type="tel"
          required
          pattern={PHONE_PATTERN}
          inputMode="tel"
          autoComplete="tel"
          value={customer.phone}
          onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
          className="mt-1.5"
        />
      </Field>
      <Button
        type="submit"
        size="lg"
        className="sm:col-span-2"
        onClick={() => !addr.fullName && setAddr((a) => ({ ...a, fullName: customer.fullName, phone: customer.phone }))}
      >
        Continue
      </Button>
    </form>
  );
}
