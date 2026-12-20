import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Hero from "@/components/Hero";
import QuoteForm from "@/components/QuoteForm";
import FlowShowcase from "@/components/FlowShowcase";
import JsonLd from "@/components/JsonLd";
import Reveal from "@/components/Reveal";
import { Faq, Head, Prices } from "@/components/Sections";
import { CITIES, cityBySlug, nearest, popularRoutes } from "@/lib/cities";
import { HOMES, quote, startingAt } from "@/lib/pricing";
import { SITE, inr } from "@/lib/site";

type P = { params: Promise<{ city: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => CITIES.map((c) => ({ city: c.slug }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = cityBySlug((await params).city);
  if (!c) return {};
  const url = `/packers-and-movers/${c.slug}/`;
  return {
    title: `Packers and Movers in ${c.name} | House Shifting from ${inr(startingAt("rk1"))}`,
    description: `Book packers and movers in ${c.name}, ${c.state}. House shifting from ${inr(startingAt("rk1"))}, office, car and bike moves from ${c.areas.slice(0, 3).join(", ")} and all of ${c.name}. Check price online.`,
    alternates: { canonical: url },
    openGraph: { url, title: `Packers and Movers in ${c.name}` },
  };
}

export default async function CityPage({ params }: P) {
  const c = cityBySlug((await params).city);
  if (!c) notFound();
  const routes = popularRoutes(c), near = nearest(c, 8);
  const faq: [string, string][] = [
    [`How much do packers and movers charge in ${c.name}?`, `Within ${c.name}, a 1 BHK starts near ${inr(startingAt("bhk1"))} and a 2 BHK near ${inr(startingAt("bhk2"))}, GST included. Stairs without a lift, packing and distance change the final price.`],
    [`Do you pick up from ${c.areas[0]} and ${c.areas[1]}?`, `Yes. We pick up from every part of ${c.name}, including ${c.areas.join(", ")}.`],
    [`How long does a move from ${c.name} to ${routes[0]?.city.name} take?`, `About ${routes[0]?.km.toLocaleString("en-IN")} km by road, which is ${quote(routes[0]?.km ?? 100, HOMES.bhk2.items, {}).eta.toLowerCase()} on a dedicated truck.`],
    [`Which highways do trucks from ${c.name} use?`, `Our trucks from ${c.name} mostly run on ${c.nh.join(", ")}, depending on the destination.`],
  ];
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE.url + "/" },
        { "@type": "ListItem", position: 2, name: "Cities", item: SITE.url + "/packers-and-movers/" },
        { "@type": "ListItem", position: 3, name: c.name, item: `${SITE.url}/packers-and-movers/${c.slug}/` }] }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", serviceType: "Packers and movers", name: `Packers and Movers in ${c.name}`, provider: { "@id": `${SITE.url}/#company` },
        areaServed: { "@type": "City", name: c.name, containedInPlace: { "@type": "State", name: c.state } }, offers: { "@type": "Offer", priceCurrency: "INR", price: startingAt("rk1") } }} />
      <div className="wrap"><nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/packers-and-movers/">Cities</Link><span>/</span><span>{c.name}</span></nav></div>
      <Hero city={c.slug} title={<>Packers and movers in <em>{c.name}</em></>} sub={`House, office, car and bike shifting from anywhere in ${c.name}. Pin your address, add items, see the price.`} />

      <section className="sec"><div className="wrap">
        <Head k={c.state} title={`Starting prices in ${c.name}`} sub={`Moves within ${c.name}, about 15 km, GST included.`} />
        <Prices city={c.slug} />
      </div></section>

      <section className="sec tint"><div className="wrap"><Head k="How it works" title={`Book your ${c.name} move in five taps`} /><FlowShowcase /></div></section>

      <section className="sec"><div className="wrap">
        <Head k="Popular routes" title={`From ${c.name} to`} />
        <ul className="routes">
          {routes.map((r, i) => { const q = quote(r.km, HOMES.bhk2.items, {}); return (
            <Reveal as="li" key={r.city.slug} delay={i * 0.05}>
              <Link href={`/book/?from=${c.slug}&to=${r.city.slug}`}>
                <span className="routes-name"><b>{c.name}</b><i aria-hidden="true" /><b>{r.city.name}</b></span>
                <span className="routes-meta"><span>{r.km.toLocaleString("en-IN")} km</span><span>{q.eta}</span><span>2 BHK from <b>{inr(q.total)}</b></span></span>
              </Link>
            </Reveal>); })}
        </ul>
      </div></section>

      <section className="sec"><div className="wrap two-col">
        <Reveal><h2 className="h3">Areas we cover in {c.name}</h2><ul className="tags">{c.areas.map((a) => <li key={a}>{a}</li>)}</ul></Reveal>
        <Reveal delay={0.1}><h2 className="h3">Nearby cities</h2><ul className="tags">{near.map((n) => <li key={n.city.slug}><Link href={`/packers-and-movers/${n.city.slug}/`}>{n.city.name}</Link></li>)}</ul></Reveal>
      </div></section>

      <section className="sec tint"><div className="wrap narrow"><Head k="FAQ" title={`Packers and movers in ${c.name}: questions`} /><Faq items={faq} /></div></section>
      <section id="quote" className="sec dark"><div className="wrap quote-wrap"><Head k="Free quote" title={`Moving from ${c.name}?`} sub="Pick the destination. The estimate shows instantly." /><QuoteForm from={c.name} /></div></section>
    </>
  );
}
