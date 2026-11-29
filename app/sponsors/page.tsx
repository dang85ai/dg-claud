import { buildPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { ArrowRight, CheckCircle2, Heart, Mail, ShieldCheck, Shirt, Trophy, Users, Wallet } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { SponsorshipInquiryForm } from "@/components/SponsorshipInquiryForm";
import { ApprovedPageBanner } from "@/components/ApprovedPageBanner";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase-public";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Sponsor the Team",
  description: "Explore jersey and community sponsorship opportunities for Caledon United FC 2018 Girls. See available placements and send an inquiry.",
  path: "/sponsors",
  previewImage: { url: "/assets/social/sponsors.jpg", width: 1200, height: 630, alt: "Sponsor armband in club colours" }
});

type Campaign = {
  slug: string; season_label: string; heading: string; tagline: string;
  description: string; contact_email: string; cheque_payee: string;
};
type Offer = {
  id: string; offer_key: string; name: string; description: string;
  pricing_mode: "any" | "fixed" | "starting_at" | "contact";
  price_cad: number | null; availability: "available" | "reserved" | "sold";
  is_visible: boolean; benefits: string[]; sort_order: number;
};

function formattedPrice(offer: Offer) {
  if (offer.pricing_mode === "any") return "Any amount";
  if (offer.pricing_mode === "contact" || offer.price_cad == null) return "Contact for pricing";
  const amount = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(Number(offer.price_cad));
  return offer.pricing_mode === "starting_at" ? amount + " and up" : amount;
}

function IconForOffer({ offerKey }: { offerKey: string }) {
  if (offerKey === "community_supporter") return <Heart size={26} aria-hidden />;
  if (offerKey === "business_sponsor") return <Users size={26} aria-hidden />;
  return <Shirt size={26} aria-hidden />;
}

function distinctBenefits(offer: Offer) {
  const normalize = (value: string) => value.trim().toLowerCase().replace(/[.!?]+$/, "");
  const seen = new Set([normalize(offer.description)]);
  return (Array.isArray(offer.benefits) ? offer.benefits : []).filter((benefit) => {
    const text = normalize(benefit);
    if (!text || seen.has(text)) return false;
    seen.add(text);
    return true;
  });
}

async function sponsorshipData(): Promise<{ campaign: Campaign | null; offers: Offer[]; error: boolean }> {
  const db = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const current = await db.from("sponsorship_campaigns")
    .select("slug,season_label,heading,tagline,description,contact_email,cheque_payee")
    .eq("is_current", true).maybeSingle();
  if (current.error || !current.data) return { campaign: null, offers: [], error: true };
  const packages = await db.from("sponsorship_offers")
    .select("id,offer_key,name,description,pricing_mode,price_cad,availability,is_visible,benefits,sort_order")
    .eq("campaign_slug", current.data.slug).eq("is_visible", true)
    .order("sort_order", { ascending: true });
  if (packages.error) return { campaign: current.data as Campaign, offers: [], error: true };
  return { campaign: current.data as Campaign, offers: (packages.data || []) as Offer[], error: false };
}

export default async function SponsorsPage({
  searchParams
}: {
  searchParams: Promise<{ package?: string | string[] }>;
}) {
  const { campaign, offers, error } = await sponsorshipData();
  const available = offers.filter((offer) => offer.availability === "available");
  const selected = (await searchParams).package;
  const initialOffer = available.find((offer) => offer.offer_key === selected)?.offer_key;

  return (
    <PublicShell showSponsors={false}>
      <ApprovedPageBanner banner="sponsors" asHeading heading="Sponsorship Opportunities" />

      <section className="border-b border-neutral-200 bg-white">
        <div className="container grid gap-5 py-7 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:py-9">
          <div className="max-w-3xl">
            <p className="text-xs font-black uppercase tracking-widest text-red-700">{campaign?.season_label || "2026–27 Sponsorship"}</p>
            <h2 className="mt-2 text-xl font-black uppercase tracking-tight text-neutral-950 sm:text-2xl">{campaign?.heading || "Support Our Girls"}</h2>
            <p className="mt-2 text-sm leading-6 text-neutral-700">{campaign?.description || "Explore current sponsorship packages and support local girls’ soccer."}</p>
            <p className="mt-2 text-xs font-bold uppercase tracking-wide text-neutral-500">{campaign?.tagline || "Local girls. Stronger together."}</p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <a href="#packages" className="btn btn-primary">View packages <ArrowRight size={18} /></a>
            <a href="#sponsor-form" className="btn btn-light">Become a sponsor</a>
          </div>
        </div>
      </section>

      <section className="border-y border-neutral-200 bg-neutral-50">
        <div className="container py-10">
          <h2 className="text-center text-2xl font-black uppercase sm:text-3xl">Your support helps provide</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: "Training & equipment", Icon: Shirt },
              { name: "Tournament opportunities", Icon: Trophy },
              { name: "Team development", Icon: Users },
              { name: "Reduced costs for families", Icon: Heart }
            ].map(({ name, Icon }) => (
              <div key={name} className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4">
                <Icon className="shrink-0 text-red-600" size={27} />
                <div className="text-sm font-black uppercase leading-snug">{name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="packages" className="section scroll-mt-24 bg-white">
        <div className="container">
          <div className="max-w-3xl">
            <div className="text-xs font-black uppercase tracking-[.2em] text-red-600">Sponsor packages</div>
            <h2 className="mt-3 text-3xl font-black uppercase tracking-tight sm:text-4xl">Support our girls</h2>
            <p className="mt-3 text-neutral-600">Contact the team to discuss current sponsorship options, placement and pricing.</p>
          </div>
          {error ? (
            <div role="alert" className="mt-7 rounded-xl border border-red-300 bg-red-50 p-5 text-red-900">
              Sponsorship availability cannot be confirmed at the moment. Please contact the team directly before making a commitment.
            </div>
          ) : null}
          {!error && available.length === 0 ? (
            <div className="mt-7 rounded-xl border border-neutral-200 p-6">There are no published sponsorship packages for this season.</div>
          ) : null}
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {available.map((offer) => {
              const benefits = distinctBenefits(offer);


              return (
                <article key={offer.id} className="overflow-hidden rounded-3xl border border-red-200 bg-white shadow-sm">
                  <div className="flex items-start justify-between gap-4 bg-black p-6 text-white">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-red-600 text-white">
                        <IconForOffer offerKey={offer.offer_key} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xl font-black uppercase leading-tight sm:text-2xl">{offer.name}</h3>
                        {offer.offer_key.includes("home") ? <div className="mt-2 text-xs font-black uppercase text-white/65">Home jersey placement</div> : null}
                        {offer.offer_key.includes("away") ? <div className="mt-2 text-xs font-black uppercase text-white/65">Away jersey placement</div> : null}
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="text-3xl font-black uppercase text-red-600">{formattedPrice(offer)}</div>
                    <p className="mt-4 text-sm leading-relaxed text-neutral-600">{offer.description}</p>
                    {benefits.length > 0 ? (
                      <ul className="mt-4 space-y-2">
                        {benefits.map((benefit, idx) => <li key={idx} className="flex gap-2 text-sm"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-red-600" /><span>{benefit}</span></li>)}
                      </ul>
                    ) : null}
                    <div className="mt-6">
                      <a href={`?package=${encodeURIComponent(offer.offer_key)}#sponsor-form`} className="btn btn-primary w-full">Enquire about this package <ArrowRight size={17} /></a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section bg-neutral-100">
        <div className="container grid gap-7 lg:grid-cols-[1.35fr_.65fr]">
          <div id="sponsor-form" className="scroll-mt-24 rounded-3xl border border-neutral-200 bg-white p-6 md:p-8">
            <div className="text-xs font-black uppercase tracking-[.16em] text-red-600">Sponsorship commitment</div>
            <h2 className="mt-2 text-3xl font-black uppercase">Ready to support our girls?</h2>
            <p className="mt-3 text-neutral-600">Complete our sponsorship interest form and the team will follow up to confirm your package and payment details.</p>
            <div className="mt-7"><SponsorshipInquiryForm key={initialOffer ?? "all"} initialOffer={initialOffer} offers={available} seasonLabel={campaign?.season_label || "Current season"} /></div>
          </div>
          <aside className="rounded-3xl bg-black p-6 text-white md:p-8">
            <div className="text-xs font-black uppercase tracking-[.16em] text-red-400">Support & payment information</div>
            <h2 className="mt-3 text-2xl font-black uppercase">Get in touch</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/70">Email or e-transfer contact:</p>
            <a className="mt-3 flex items-center gap-2 break-all text-sm font-black text-red-400 underline underline-offset-4" href={"mailto:" + (campaign?.contact_email || "girlsoccer2018@gmail.com")}>
              <Mail className="shrink-0" size={19} />{campaign?.contact_email || "girlsoccer2018@gmail.com"}
            </a>
            <div className="mt-7 border-t border-white/20 pt-6">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-white/60"><Wallet size={18} />Cheques payable to</div>
              <p className="mt-3 font-black">{campaign?.cheque_payee || "Caledon United FC 2018 Girls"}</p>
            </div>
            <div className="mt-7 border-t border-white/20 pt-6 text-sm text-white/65">
              <ShieldCheck className="mb-2 text-red-400" size={22} />
              Sponsorship terms, placement and payment are confirmed by the team. This website does not collect payments.
            </div>
            <Link href="/contact" className="btn btn-primary mt-7 w-full">Contact the team</Link>
          </aside>
        </div>
      </section>
      <div className="bg-black px-4 py-6 text-center text-sm font-black uppercase tracking-widest text-red-400">
        Caledon United FC 2018 Girls · {campaign?.season_label || "Team season"} · {campaign?.tagline || "Local girls. Stronger together."}
      </div>
      <section aria-labelledby="practical-guide-title" className="section border-t border-neutral-200">
        <div className="container max-w-4xl">
          <h2 id="practical-guide-title" className="text-3xl font-black uppercase tracking-tight">How sponsorship works</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <article className="card p-5 sm:p-6">
              <h3 className="text-lg font-black">Before you send an inquiry</h3>
              <p className="mt-2 text-sm leading-7 text-neutral-700">Decide whether your business is interested in a particular placement or would like the team to explain the options. Have your business name, a contact person, and a preferred way to reach you ready. If you have a budget or a date you are working toward, include it so the team can discuss options that fit.</p>
            </article>
            <article className="card p-5 sm:p-6">
              <h3 className="text-lg font-black">From inquiry to confirmation</h3>
              <p className="mt-2 text-sm leading-7 text-neutral-700">The team reviews the inquiry, checks current availability and follows up about the proposed support. A placement is confirmed when the team agrees on the details with you. Ask how the placement will appear and when the team needs your approval, especially if you are planning a related announcement or print deadline.</p>
            </article>
            <article className="card p-5 sm:p-6">
              <h3 className="text-lg font-black">Preparing a logo</h3>
              <p className="mt-2 text-sm leading-7 text-neutral-700">If you are considering a logo placement, identify the person who can approve use of your branding. Have the approved spelling of your business name and a clean logo file available. Share it once the team confirms the required format, colour treatment and deadline for the placement.</p>
            </article>
            <article className="card p-5 sm:p-6">
              <h3 className="text-lg font-black">Before arranging payment</h3>
              <p className="mt-2 text-sm leading-7 text-neutral-700">Wait for the team to confirm the amount, payment instructions and next steps. If you need a receipt or have a question about how your sponsorship will be acknowledged, bring it up during the follow-up. If your plans change, contact the team through the sponsorship or contact page so the request can be updated.</p>
            </article>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="/contact" className="btn btn-light">Contact the team</a>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}

