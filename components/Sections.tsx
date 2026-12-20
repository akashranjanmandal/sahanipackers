import Link from "next/link";
import Image from "next/image";
import Reveal from "./Reveal";
import JsonLd from "./JsonLd";
import { CITIES } from "@/lib/cities";
import { HOMES, startingAt, TRUCKS } from "@/lib/pricing";
import { inr } from "@/lib/site";
import { Icon, Scene, SizeArt, TruckArt } from "./Art";


export function Services() {
  const S = [
    ["home", "House shifting", "1 RK to 4 BHK, packed and moved.", `From ${inr(startingAt("rk1"))}`],
    ["office", "Office move", "Desks and systems, moved over a weekend.", "Plan in one call"],
    ["vehicle", "Car and bike", "On a carrier, never driven.", "Any city to any city"],
    ["truck", "Mini truck", "A pickup and crew for small loads.", "Book by the trip"],
  ];
  return (
    <div className="serv">
      {S.map(([k, t, s, n], i) => (
        <Reveal key={k} delay={i * 0.07}>
          <Link href={`/book/?service=${k}`} className="serv-card">
            <span className="serv-scene"><Scene kind={k} /></span>
            <h3>{t}</h3>
            <p>{s}</p>
            <span className="serv-foot"><span>{n}</span><span className="arr" aria-hidden="true">→</span></span>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

export function Prices({ city }: { city?: string }) {
  const keys = ["few", "rk1", "bhk1", "bhk2", "bhk3", "bhk4"];
  return (
    <div className="prices">
      <ul className="price-list">
        {keys.map((k, i) => (
          <Reveal as="li" key={k} delay={i * 0.05}>
            <Link href={`/book/?home=${k}${city ? "&from=" + city : ""}`}><SizeArt size={k} /><span>{HOMES[k].label}</span><b>{inr(startingAt(k))}</b><span className="arr" aria-hidden="true">→</span></Link>
          </Reveal>
        ))}
      </ul>
      <Reveal className="fleet">
        <p className="fleet-h">Trucks we send</p>
        <ul>{TRUCKS.map((t) => <li key={t.id}><TruckArt ft={t.ft} /><span>{t.name}</span><small>{t.ft} ft · {t.cft} CFT</small></li>)}</ul>
      </Reveal>
    </div>
  );
}

export function TruckBand() {
  return (
    <section className="band">
      <div className="wrap band-in">
        <Reveal className="band-img"><Image src="/truck.jpg" alt="Sahani Packers and Movers truck with the company name painted on the side" width={1286} height={710} sizes="(min-width: 960px) 55vw, 100vw" /></Reveal>
        <Reveal className="band-say" delay={0.1}>
          <h2>Our name is painted on our trucks.</h2>
          <p>So is our phone number. Call it at any hour and you reach us.</p>
          <ul className="perks">{[["rupee", "Free quote"], ["packing", "Packing and loading"], ["india", "All-India service"], ["phone", "24×7 phone"]].map(([i, t]) => <li key={t}><Icon name={i} />{t}</li>)}</ul>
        </Reveal>
      </div>
    </section>
  );
}

const TOP = ["delhi", "mumbai", "bengaluru", "hyderabad", "chennai", "kolkata", "pune", "bhubaneswar", "ahmedabad", "jaipur", "lucknow", "gurugram", "noida", "patna", "cuttack", "visakhapatnam", "indore", "chandigarh", "kochi", "ranchi", "nagpur", "surat", "guwahati", "sambalpur"];
export function CityGrid() {
  return (
    <>
      <ul className="cgrid">
        {TOP.map((s, i) => { const c = CITIES.find((x) => x.slug === s)!; return (
          <Reveal as="li" key={s} delay={(i % 8) * 0.03}><Link href={`/packers-and-movers/${s}/`}><Icon name="pin" className="ic cg-ic" /><span>{c.name}</span><small>{c.state}</small></Link></Reveal>
        ); })}
      </ul>
      <p className="center"><Link className="btn ghost" href="/packers-and-movers/">See all {CITIES.length} cities</Link></p>
    </>
  );
}

export function Marquee() {
  const names = CITIES.slice(0, 30).map((c) => c.name);
  return (
    <div className="marq" aria-hidden="true"><div className="marq-in">{[...names, ...names].map((n, i) => <span key={i}>{n}</span>)}</div></div>
  );
}

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <div className="faq">{items.map(([q, a]) => <details key={q}><summary>{q}<span aria-hidden="true" /></summary><p>{a}</p></details>)}</div>
    </>
  );
}

export function Head({ k, title, sub }: { k?: string; title: string; sub?: string }) {
  return (
    <Reveal className="head">
      {k && <p className="kicker">{k}</p>}
      <h2>{title}</h2>
      {sub && <p className="lede">{sub}</p>}
    </Reveal>
  );
}
