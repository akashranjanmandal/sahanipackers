import type { Metadata } from "next";
import Link from "next/link";
import { byState, CITIES } from "@/lib/cities";
import { Head } from "@/components/Sections";

export const metadata: Metadata = {
  title: "Packers and Movers in All Cities of India",
  description: `Sahani Packers and Movers serves ${CITIES.length}+ cities across India. Pick your city to check house shifting prices, popular routes and book online.`,
  alternates: { canonical: "/packers-and-movers/" },
};

export default function Cities() {
  return (
    <section className="sec page-top">
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Cities</span></nav>
        <Head title="Packers and movers across India" sub="Pick your city for local prices, popular routes and booking." />
        <div className="states">
          {byState().map(([s, cs]) => (
            <div key={s} className="state"><h2>{s}</h2><ul>{cs.map((c) => <li key={c.slug}><Link href={`/packers-and-movers/${c.slug}/`}>{c.name}</Link></li>)}</ul></div>
          ))}
        </div>
      </div>
    </section>
  );
}
