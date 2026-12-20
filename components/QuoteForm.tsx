"use client";
import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { CITIES, cityByName, roadKm } from "@/lib/cities";
import { HOMES, quote } from "@/lib/pricing";
import { inr, waLink } from "@/lib/site";
import { TruckArt } from "./Art";

const SIZES = ["few", "rk1", "bhk1", "bhk2", "bhk3", "bhk4"];
const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

export default function QuoteForm({ from = "", to = "" }: { from?: string; to?: string }) {
  const id = useId();
  const [v, setV] = useState({ from, to, home: "bhk2", date: iso(new Date(Date.now() + 7 * 864e5)), phone: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [res, setRes] = useState<null | { a: string; b: string; km: number; q: ReturnType<typeof quote> }>(null);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setV({ ...v, [k]: e.target.value }); setErr({ ...err, [k]: "" }); };
  const phone = v.phone.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const A = cityByName(v.from), B = cityByName(v.to), E: Record<string, string> = {};
    if (!A) E.from = "Choose a city from the list";
    if (!B) E.to = "Choose a city from the list";
    if (!/^[6-9]\d{9}$/.test(phone)) E.phone = "Enter a 10-digit mobile number";
    setErr(E);
    if (Object.keys(E).length) return (document.getElementById(`${id}-${Object.keys(E)[0]}`) as HTMLInputElement)?.focus();
    const km = roadKm(A!, B!);
    setRes({ a: A!.slug, b: B!.slug, km, q: quote(km, HOMES[v.home].items, { packing: true }) });
  }
  const F = (k: "from" | "to" | "phone", label: string, extra: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="field">
      <span>{label}</span>
      <input id={`${id}-${k}`} value={v[k]} onChange={set(k)} aria-invalid={!!err[k]} aria-describedby={`${id}-${k}-e`} {...extra} />
      <small className="err" id={`${id}-${k}-e`}>{err[k]}</small>
    </label>
  );

  return (
    <div className="quote">
      <form className="quote-form" onSubmit={submit} noValidate>
        <datalist id={`${id}-c`}>{CITIES.map((c) => <option key={c.slug} value={c.name} />)}</datalist>
        <div className="quote-row">
          {F("from", "Moving from", { list: `${id}-c`, placeholder: "City", autoComplete: "off" })}
          {F("to", "Moving to", { list: `${id}-c`, placeholder: "City", autoComplete: "off" })}
        </div>
        <div className="quote-row">
          <label className="field"><span>Home size</span><select value={v.home} onChange={set("home")}>{SIZES.map((s) => <option key={s} value={s}>{HOMES[s].label}</option>)}</select></label>
          <label className="field"><span>Shifting date</span><input type="date" value={v.date} min={iso(new Date())} onChange={set("date")} /></label>
        </div>
        {F("phone", "Mobile number", { type: "tel", inputMode: "tel", autoComplete: "tel-national", placeholder: "10-digit number", maxLength: 14 })}
        <button className="btn lg block">Get free quote<span className="arr" aria-hidden="true">→</span></button>
      </form>
      <AnimatePresence>
        {res && (
          <motion.div className="quote-res" role="status" initial={{ opacity: 0, y: 20, height: 0 }} animate={{ opacity: 1, y: 0, height: "auto" }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}>
            <div className="quote-res-in">
              <p className="muted">{v.from} to {v.to} · {res.km.toLocaleString("en-IN")} km · {HOMES[v.home].label}</p>
              <p className="quote-total">{inr(res.q.total * 0.93)} <span>to</span> {inr(res.q.total * 1.1)}</p>
              <div className="qr-truck"><TruckArt ft={res.q.truck.ft} className="truck-art full" /><p className="muted">{res.q.truck.name} · {res.q.eta} · packing included</p></div>
              <div className="quote-acts">
                <Link className="btn" href={`/book/?from=${res.a}&to=${res.b}&home=${v.home}&date=${v.date}`}>Continue booking</Link>
                <a className="btn ghost" target="_blank" rel="noopener" href={waLink(`Hello Sahani Packers and Movers, I need a quote.\nFrom: ${v.from}\nTo: ${v.to}\nHome: ${HOMES[v.home].label}\nDate: ${v.date}\nMobile: ${phone}`)}>Get a callback</a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
