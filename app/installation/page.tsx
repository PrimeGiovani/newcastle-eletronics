import { BadgeCheck, MessageCircle, Phone } from "lucide-react";
import { buildMetadata, faqJsonLd } from "@/lib/seo";
import { LeadForm } from "@/components/forms/lead-forms";
import { JsonLd } from "@/components/json-ld";
import { Breadcrumbs } from "@/components/page-breadcrumbs";
import { site, waLink } from "@/lib/config";

export const metadata = buildMetadata({
  title: "Recommended Installers for ACs & Appliances in Nigeria",
  description:
    "Need an installer for your Newcastle AC, gas hob, range hood or oven? Ask us for a recommended, trusted installer in Lagos and across Nigeria.",
  path: "/installation",
});
const services = [
  "Split and standing air conditioners",
  "Gas hob connection",
  "Range hood fitting",
  "Built-in ovens and microwaves",
  "Solar systems (when available)",
];
const faqs = [
  {
    q: "Is installation included in the product price?",
    a: "No. You can use your own installer. If you'd like one, Newcastle can recommend a trusted installer – you agree the price with them and pay them directly.",
  },
  {
    q: "How do I get a recommended installer?",
    a: `Contact Newcastle after your purchase – WhatsApp ${site.whatsappLocal}, call ${site.phoneLocal}, or use the form on this page. We'll put you in touch with a trusted installer near you, and you arrange the job and price with them.`,
  },
];

export default function InstallationPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <Breadcrumbs items={[{ name: "Installation", path: "/installation" }]} />
      <section className="container grid gap-10 pb-10 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl font-semibold tracking-tightest sm:text-5xl">Need an installer? We can recommend one.</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Installation isn&apos;t included with your purchase, and you&apos;re free to use your own installer. If you&apos;d like help,
            Newcastle can recommend a trusted installer – you agree the price and pay them directly.
          </p>
          <ul className="mt-8 divide-y rounded-[28px] bg-cloud dark:bg-muted">
            {services.map((s) => (
              <li key={s} className="flex gap-3 p-4">
                <BadgeCheck className="h-5 w-5 shrink-0 text-electric" />
                {s}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={waLink("quote", "Installation enquiry:")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#25D366] px-6 font-medium text-white"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp {site.whatsappLocal}
            </a>
            <a
              href={site.phoneHref}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/15 px-6 font-medium dark:border-white/20"
            >
              <Phone className="h-4 w-4" />
              Call {site.phoneLocal}
            </a>
          </div>
          <div className="mt-8 space-y-4">
            {faqs.map((f) => (
              <div key={f.q}>
                <p className="font-semibold">{f.q}</p>
                <p className="text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="h-fit rounded-[28px] bg-white p-6 shadow-card dark:bg-card sm:p-8">
          <h2 className="mb-2 text-2xl font-semibold">Ask for a recommended installer</h2>
          <p className="mb-6 text-sm text-muted-foreground">
            Tell us what you bought and where, and we&apos;ll recommend a trusted installer near you.
          </p>
          <LeadForm type="installation" showDate />
        </div>
      </section>
    </>
  );
}
