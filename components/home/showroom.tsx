import { Clock, MapPin, MessageCircle, Navigation, Phone, Store, Truck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { mapsLink, site, waLink } from "@/lib/config";
import { cn } from "@/lib/utils";

/** Visit-the-showroom block: address, hours, delivery promise and one-tap directions, call and WhatsApp. */
export function Showroom() {
  const rows = [
    [MapPin, "Address", site.addressLine],
    [Clock, "Opening hours", "Monday to Saturday, 8am to 6pm"],
    [Truck, "Delivery", `Free anywhere in Nigeria on orders over ₦1M. Lagos: ${site.deliveryPromise} after your WhatsApp delivery quote.`],
    [Store, "Pickup", "Free pickup from the showroom."],
  ] as const;
  return (
    <section className="section container" aria-labelledby="showroom-h">
      <div className="tile reveal grid gap-8 p-8 sm:p-14 lg:grid-cols-2 lg:gap-14">
        <div className="text-center lg:text-left">
          <p className="eyebrow">Visit our showroom</p>
          <h2 id="showroom-h" className="mt-2 text-3xl font-semibold tracking-tightest sm:text-5xl">
            See it before you buy, in Iyana Iba.
          </h2>
          <p className="mt-4 text-lg text-ink-muted dark:text-white/70">
            Come and see our air conditioners, gas hobs and sound systems working, talk to our team, and collect your order for free.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <a href={mapsLink()} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "electric", size: "lg" })}>
              <Navigation />
              Get directions
            </a>
            <a href={site.phoneHref} className={buttonVariants({ variant: "outline", size: "lg" })}>
              <Phone />
              Call {site.phoneLocal}
            </a>
          </div>
          <a
            href={waLink("sales")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#128C7E] hover:underline dark:text-[#25D366]"
          >
            <MessageCircle className="h-4 w-4" />
            Or WhatsApp {site.whatsappLocal}
          </a>
        </div>
        <dl className="grid content-center gap-3">
          {rows.map(([I, label, value]) => (
            <div key={label} className={cn("flex gap-4 rounded-[20px] bg-white p-5 dark:bg-card")}>
              <I className="mt-0.5 h-6 w-6 shrink-0 text-electric" strokeWidth={1.5} />
              <div>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 font-semibold">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
