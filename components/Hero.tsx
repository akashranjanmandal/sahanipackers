"use client";
import Link from "next/link";
import RouteArt from "./RouteArt";
import { SITE, tel } from "@/lib/site";

const SERV = [["home", "House"], ["office", "Office"], ["vehicle", "Car & bike"], ["truck", "Mini truck"]];

export default function Hero({ title, sub, city }: { title?: React.ReactNode; sub?: string; city?: string }) {
  const q = city ? `?from=${city}` : "";
  return (
    <section className="hero">
      <div className="wrap hero-in">
        <div className="hero-say">
          <p className="pill rise" style={{ animationDelay: "0ms" }}><span className="dot live" />Open 24×7 · All-India service</p>
          <h1 className="rise" style={{ animationDelay: "70ms" }}>{title ?? <>Packers and movers, <em>booked in two minutes.</em></>}</h1>
          <p className="lede rise" style={{ animationDelay: "140ms" }}>{sub ?? "Drop two pins, add your items, see the price. We pack, load and drive it anywhere in India."}</p>
          <div className="hero-serv rise" style={{ animationDelay: "210ms" }}>
            {SERV.map(([k, l]) => <Link key={k} href={`/book/?service=${k}${city ? "&from=" + city : ""}`} className="chip">{l}</Link>)}
          </div>
          <div className="hero-cta rise" style={{ animationDelay: "280ms" }}>
            <Link className="btn lg" href={`/book/${q}`}>Book your move<span className="arr" aria-hidden="true">→</span></Link>
            <a className="btn lg ghost" href={`tel:+91${SITE.phone}`}>Call {tel(SITE.phone)}</a>
          </div>
        </div>
        <div className="hero-art rise" style={{ animationDelay: "200ms" }}>
          <RouteArt />
        </div>
      </div>
    </section>
  );
}
