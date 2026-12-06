import type { Dispatch, SetStateAction } from "react";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { PHONE_HINT, PHONE_PATTERN, STATES } from "@/lib/nigeria";
import { cn } from "@/lib/utils";
import { emptyAddr, type Addr, type Customer } from "./types";

type Props = {
  onSubmit: (e: React.FormEvent) => void;
  saved: Addr[];
  addr: Addr;
  setAddr: Dispatch<SetStateAction<Addr>>;
  customer: Customer;
  lgas: string[] | undefined;
  signedIn: boolean;
  saveAddress: boolean;
  setSaveAddress: Dispatch<SetStateAction<boolean>>;
};

export function AddressStep({ onSubmit: next, saved, addr, setAddr, customer, lgas, signedIn, saveAddress, setSaveAddress }: Props) {
  return (
    <form onSubmit={next} className="grid gap-4 sm:grid-cols-2">
      <h2 className="text-xl font-semibold sm:col-span-2">Shipping address</h2>
      {saved.length > 0 && (
        <div className="grid gap-2 sm:col-span-2">
          {saved.map((a) => (
            <button
              type="button"
              key={a.id}
              onClick={() => setAddr(a)}
              className={cn(
                "flex items-start gap-3 rounded-2xl border p-4 text-left text-sm",
                addr.id === a.id && "border-electric ring-2 ring-electric/20",
              )}
            >
              <MapPin className="mt-0.5 h-4 w-4 text-electric" />
              <span>
                <b>{a.fullName}</b> · {a.phone}
                <br />
                {a.line1}, {a.city}, {a.lga}, {a.state}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAddr({ ...emptyAddr, fullName: customer.fullName, phone: customer.phone })}
            className="text-left text-sm font-semibold text-electric"
          >
            + Use a new address
          </button>
        </div>
      )}
      <Field label="Recipient name *">
        <Input
          required
          value={addr.fullName}
          onChange={(e) => setAddr({ ...addr, id: undefined, fullName: e.target.value })}
          autoComplete="shipping name"
          className="mt-1.5"
        />
      </Field>
      <Field label="Recipient phone *" hint={PHONE_HINT}>
        <Input
          type="tel"
          inputMode="tel"
          required
          pattern={PHONE_PATTERN}
          value={addr.phone}
          onChange={(e) => setAddr({ ...addr, id: undefined, phone: e.target.value })}
          autoComplete="shipping tel"
          className="mt-1.5"
        />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Street address *">
          <Input
            required
            minLength={4}
            placeholder="House number and street"
            value={addr.line1}
            onChange={(e) => setAddr({ ...addr, id: undefined, line1: e.target.value })}
            autoComplete="shipping address-line1"
            className="mt-1.5"
          />
        </Field>
      </div>
      <Field label="Apartment, estate, floor">
        <Input
          value={addr.line2}
          onChange={(e) => setAddr({ ...addr, id: undefined, line2: e.target.value })}
          autoComplete="shipping address-line2"
          className="mt-1.5"
        />
      </Field>
      <Field label="Nearest landmark">
        <Input
          placeholder="e.g. Opposite GTBank"
          value={addr.landmark}
          onChange={(e) => setAddr({ ...addr, id: undefined, landmark: e.target.value })}
          className="mt-1.5"
        />
      </Field>
      <Field label="State *">
        <Select
          required
          value={addr.state}
          onChange={(e) => setAddr({ ...addr, id: undefined, state: e.target.value, lga: "" })}
          autoComplete="shipping address-level1"
          className="mt-1.5"
        >
          {STATES.map((s) => (
            <option key={s.name}>{s.name}</option>
          ))}
        </Select>
      </Field>
      <Field label="LGA *">
        {lgas ? (
          <Select required value={addr.lga} onChange={(e) => setAddr({ ...addr, id: undefined, lga: e.target.value })} className="mt-1.5">
            <option value="">Select LGA</option>
            {lgas.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </Select>
        ) : (
          <Input
            required
            value={addr.lga}
            onChange={(e) => setAddr({ ...addr, id: undefined, lga: e.target.value })}
            placeholder="Local Government Area"
            className="mt-1.5"
          />
        )}
      </Field>
      <div className="sm:col-span-2">
        <Field label="City / Town *">
          <Input
            required
            value={addr.city}
            onChange={(e) => setAddr({ ...addr, id: undefined, city: e.target.value })}
            autoComplete="shipping address-level2"
            className="mt-1.5"
          />
        </Field>
      </div>
      {signedIn && !addr.id && (
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input
            type="checkbox"
            checked={saveAddress}
            onChange={(e) => setSaveAddress(e.target.checked)}
            className="h-4 w-4 accent-electric"
          />
          Save this address to my account
        </label>
      )}
      <Button type="submit" size="lg" className="sm:col-span-2">
        Continue to payment
      </Button>
    </form>
  );
}
