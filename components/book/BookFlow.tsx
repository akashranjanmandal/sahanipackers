"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useSpring, useTransform } from "motion/react";
import PlaceInput from "./PlaceInput";
import { along, reverse, route, type Place, type Route } from "./geo";
import { cityBySlug } from "@/lib/cities";
import { CATS, EXTRAS, HOMES, ITEMS, SERVICES, countOf, quote, type ExtraKey, type ItemKey, type Items, type ServiceKey } from "@/lib/pricing";
import { SITE, inr, waLink } from "@/lib/site";
import { Icon, SizeArt, TruckArt } from "../Art";

const MapView = dynamic(() => import("./MapView"), { ssr: false, loading: () => <div className="lmap lmap-load" /> });

const STEPS = ["Pickup and drop", "Date and size", "Your items", "Price", "Your details"];
const SLOTS = { am: "7 – 10 am", mid: "10 am – 1 pm", pm: "2 – 5 pm" };
const PAY = { cod: ["Pay after delivery", "Cash or UPI to the crew"], upi: ["UPI advance", "Lock the date with 10%"], card: ["Card", "Debit or credit"] };
const TRACK = ["Booking confirmed", "Crew at pickup", "Packed and loaded", "On the road", "Delivered"];
const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const cityPlace = (s: string | null): Place | null => { const c = s ? cityBySlug(s) : null; return c ? { label: c.name, sub: c.state, lat: c.lat, lon: c.lon } : null; };
const ease = [0.2, 0.7, 0.2, 1] as const;

function Money({ v }: { v: number }) {
  const s = useSpring(v, { stiffness: 120, damping: 22 });
  const t = useTransform(s, (x) => inr(x));
  useEffect(() => { s.set(v); }, [s, v]);
  return <motion.span>{t}</motion.span>;
}

export default function BookFlow() {
  const sp = useSearchParams();
  const initService = ((): ServiceKey => {
    const s = sp.get("service") as ServiceKey, h = sp.get("home");
    if (s && s in SERVICES) return s;
    return (Object.keys(SERVICES) as ServiceKey[]).find((k) => h && (SERVICES[k].sizes as readonly string[]).includes(h)) || "home";
  })();
  const initSize = (() => { const h = sp.get("home"); return h && (SERVICES[initService].sizes as readonly string[]).includes(h) ? h : SERVICES[initService].def; })();

  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [service, setService] = useState<ServiceKey>(initService);
  const [size, setSize] = useState(initSize);
  const [items, setItems] = useState<Items>({ ...HOMES[initSize].items });
  const [extras, setExtras] = useState<Partial<Record<ExtraKey, boolean>>>({ packing: initService === "home" || initService === "office" });
  const [from, setFrom] = useState<Place | null>(cityPlace(sp.get("from")));
  const [to, setTo] = useState<Place | null>(cityPlace(sp.get("to")));
  const [rt, setRt] = useState<Route | null>(null);
  const [routing, setRouting] = useState(false);
  const [date, setDate] = useState(() => { const d = sp.get("date"); return d && d >= iso(new Date()) ? d : iso(new Date(Date.now() + 2 * 864e5)); });
  const [slot, setSlot] = useState<keyof typeof SLOTS>("am");
  const [floors, setFloors] = useState({ from: 0, to: 0, lift: true });
  const [pay, setPay] = useState<keyof typeof PAY>("cod");
  const [who, setWho] = useState({ name: "", phone: "", note: "" });
  const [cat, setCat] = useState<string>("Furniture");
  const [err, setErr] = useState("");
  const [ref, setRef] = useState("");
  const [prog, setProg] = useState(0);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!from || !to) { setRt(null); return; }
    const ac = new AbortController();
    setRouting(true);
    route(from, to, ac.signal).then((r) => { setRt(r); setRouting(false); }).catch(() => {});
    return () => ac.abort();
  }, [from, to]);

  const q = useMemo(() => (rt ? quote(rt.km, items, extras, floors.lift ? 0 : floors.from + floors.to) : null), [rt, items, extras, floors]);
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() + i * 864e5); return { iso: iso(d), d }; }), []);

  // Tracking preview after booking
  useEffect(() => {
    if (step !== 5) return;
    let raf = 0; const start = performance.now(), dur = 16000;
    const tick = (n: number) => { const t = Math.min(1, (n - start) / dur); setProg(t); if (t < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step]);

  const chooseService = (s: ServiceKey) => { setService(s); const z = SERVICES[s].def; setSize(z); setItems({ ...HOMES[z].items }); setExtras({ packing: s === "home" || s === "office" }); };
  const chooseSize = (z: string) => { setSize(z); setItems({ ...HOMES[z].items }); };
  const bump = (k: ItemKey, d: number) => setItems((it) => ({ ...it, [k]: Math.max(0, Math.min(199, (it[k] || 0) + d)) }));
  const drag = async (k: "from" | "to", lat: number, lon: number) => { const p = await reverse(lat, lon); (k === "from" ? setFrom : setTo)(p); };

  function check(n: number) {
    if (n >= 0 && (!from || !to)) return "Choose both pickup and drop.";
    if (n >= 0 && rt && rt.km < 1) return "Pickup and drop are the same place.";
    if (n >= 0 && !rt) return "Finding the route, one moment.";
    if (n >= 2 && countOf(items) === 0) return "Add at least one item.";
    if (n >= 4 && who.name.trim().length < 2) return "Enter your name.";
    if (n >= 4 && !/^[6-9]\d{9}$/.test(who.phone.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""))) return "Enter a 10-digit mobile number.";
    return "";
  }
  function go(n: number) {
    if (n > step) { const e = check(step); if (e) { setErr(e); return; } }
    setErr(""); setDir(n > step ? 1 : -1);
    if (n === 5) setRef("SPM" + Math.random().toString(36).slice(2, 8).toUpperCase());
    setStep(n);
    top.current?.scrollTo({ top: 0, behavior: "smooth" });
  }

  const truck = step === 5 && rt ? along(rt.coords, prog) : null;
  const stage = Math.min(TRACK.length - 1, Math.floor(prog * TRACK.length));
  const sizes = SERVICES[service].sizes as readonly string[];
  const catItems = (Object.keys(ITEMS) as ItemKey[]).filter((k) => ITEMS[k].cat === cat);
  const msg = q && from && to ? `New booking ${ref}\n${who.name}, ${who.phone}\nFrom: ${from.label}, ${from.sub}\nTo: ${to.label}, ${to.sub}\n${HOMES[size].label} · ${q.truck.name}\nDate: ${date}, ${SLOTS[slot]}\nEstimate: ${inr(q.total)}` : "";

  return (
    <div className={`book step-${step}`}>
      <div className="book-map">
        <MapView from={from} to={to} coords={rt?.coords} truck={truck} onDrag={step === 0 ? drag : undefined} />
        <AnimatePresence>
          {rt && step < 5 && (
            <motion.div className="map-chip" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <b>{rt.km <= 60 ? "Within city" : "Intercity"}</b> · {rt.km.toLocaleString("en-IN")} km{q && <> · {q.eta}</>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="book-panel" ref={top}>
        {step < 5 && (
          <div className="book-head">
            <div className="book-head-row">
              {step > 0 ? <button type="button" className="back" onClick={() => go(step - 1)} aria-label="Back">←</button> : <Link className="back" href="/" aria-label="Home">←</Link>}
              <div><small>Step {step + 1} of {STEPS.length}</small><h1>{STEPS[step]}</h1></div>
            </div>
            <div className="book-prog" aria-hidden="true">{STEPS.map((_, i) => <i key={i}><motion.b initial={false} animate={{ scaleX: i <= step ? 1 : 0 }} transition={{ duration: 0.4, ease }} /></i>)}</div>
          </div>
        )}

        <AnimatePresence mode="wait" custom={dir}>
          <motion.div key={step} className="book-body" custom={dir} initial={{ opacity: 0, x: 30 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 * dir }} transition={{ duration: 0.3, ease }}>
            {step === 0 && (
              <>
                <div className="seg4" role="radiogroup" aria-label="Service">
                  {(Object.keys(SERVICES) as ServiceKey[]).map((s) => <button key={s} type="button" role="radio" aria-checked={service === s} className={service === s ? "on" : ""} onClick={() => chooseService(s)}><Icon name={s} />{SERVICES[s].label}{service === s && <motion.i layoutId="seg" className="seg-bg" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}</button>)}
                </div>
                <div className="places">
                  <PlaceInput kind="from" label="Pickup" value={from} onChange={setFrom} />
                  <PlaceInput kind="to" label="Drop" value={to} onChange={setTo} />
                </div>
                {routing && <p className="hint">Finding the best road…</p>}
                {!from && !to && (
                  <div className="quick"><p className="hint">Popular right now</p>
                    {[["kolkata", "bengaluru"], ["bhubaneswar", "hyderabad"], ["delhi", "mumbai"], ["pune", "bengaluru"]].map(([a, b]) => (
                      <button key={a + b} type="button" onClick={() => { setFrom(cityPlace(a)); setTo(cityPlace(b)); }}>{cityBySlug(a)!.name}<span aria-hidden="true">→</span>{cityBySlug(b)!.name}</button>
                    ))}
                  </div>
                )}
                <p className="hint">Drag the A and B pins on the map to fine-tune.</p>
              </>
            )}

            {step === 1 && (
              <>
                <div><p className="lab">Shifting date</p>
                  <div className="days">{days.map(({ iso: d, d: dt }) => { const n = dt.getDate(), peak = n >= 27 || n <= 3; return (
                    <button key={d} type="button" className={date === d ? "on" : ""} aria-pressed={date === d} onClick={() => setDate(d)}>
                      <small>{dt.toLocaleDateString("en-IN", { weekday: "short" })}</small><b>{n}</b><small>{peak ? "Busy" : dt.toLocaleDateString("en-IN", { month: "short" })}</small>
                    </button>); })}</div></div>
                <div><p className="lab">Crew arrives</p><div className="chips">{(Object.keys(SLOTS) as (keyof typeof SLOTS)[]).map((s) => <button key={s} type="button" aria-pressed={slot === s} className={slot === s ? "on" : ""} onClick={() => setSlot(s)}><Icon name={s} />{SLOTS[s]}</button>)}</div></div>
                <div><p className="lab">{service === "office" ? "Office size" : service === "vehicle" ? "Vehicle" : "Home size"}</p>
                  <div className="sizes">{sizes.map((z) => <button key={z} type="button" aria-pressed={size === z} className={size === z ? "on" : ""} onClick={() => chooseSize(z)}><SizeArt size={z} /><b>{HOMES[z].label}</b><small>{countOf(HOMES[z].items)} items</small></button>)}</div></div>
                {service !== "vehicle" && (
                  <div className="floors">
                    <label className="switch"><input type="checkbox" checked={floors.lift} onChange={(e) => setFloors({ ...floors, lift: e.target.checked })} /><span />Lift available at both places</label>
                    <AnimatePresence>{!floors.lift && (
                      <motion.div className="floor-row" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                        {(["from", "to"] as const).map((k) => <div key={k} className="stepper-row"><span>{k === "from" ? "Pickup floor" : "Drop floor"}</span><span className="stepper"><button type="button" aria-label="Lower floor" onClick={() => setFloors({ ...floors, [k]: Math.max(0, floors[k] - 1) })}>−</button><b>{floors[k] || "G"}</b><button type="button" aria-label="Higher floor" onClick={() => setFloors({ ...floors, [k]: Math.min(30, floors[k] + 1) })}>+</button></span></div>)}
                      </motion.div>)}</AnimatePresence>
                  </div>
                )}
              </>
            )}

            {step === 2 && (
              <>
                <div className="tabs" role="tablist">{CATS.map((c) => <button key={c} role="tab" type="button" aria-selected={cat === c} className={cat === c ? "on" : ""} onClick={() => setCat(c)}><Icon name={{ Furniture: "sofa", Appliances: "fridge", Electronics: "tv", Office: "desk", Boxes: "carton", Vehicles: "bike" }[c]!} />{c}{cat === c && <motion.i layoutId="tab" className="tab-bar" />}</button>)}</div>
                <ul className="items">{catItems.map((k) => (
                  <motion.li key={k} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <span className="it-ic"><Icon name={k} /></span><span className="it-name">{ITEMS[k].name}<small>{ITEMS[k].cft} CFT</small></span>
                    <span className="stepper"><button type="button" aria-label={`Remove one ${ITEMS[k].name}`} onClick={() => bump(k, -1)} disabled={!items[k]}>−</button>
                      <AnimatePresence mode="popLayout" initial={false}><motion.b key={items[k] || 0} initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}>{items[k] || 0}</motion.b></AnimatePresence>
                      <button type="button" aria-label={`Add one ${ITEMS[k].name}`} onClick={() => bump(k, 1)}>+</button></span>
                  </motion.li>))}
                </ul>
                <p className="lab">Add-ons</p>
                <div className="extras">{(Object.keys(EXTRAS) as ExtraKey[]).map((k) => (
                  <label key={k} className={`extra${extras[k] ? " on" : ""}`}><input type="checkbox" checked={!!extras[k]} onChange={(e) => setExtras({ ...extras, [k]: e.target.checked })} /><Icon name={k} className="ic ex-ic" /><span><b>{EXTRAS[k].name}</b><small>{EXTRAS[k].note}</small></span><i aria-hidden="true" /></label>
                ))}</div>
              </>
            )}

            {step === 3 && q && (
              <>
                <div className="truckcard">
                  <motion.div className="tc-art" initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.7, ease }}><TruckArt ft={q.truck.ft} className="truck-art full" /></motion.div>
                  <div><b>{q.trips > 1 ? `${q.trips} × ` : ""}{q.truck.name}</b><small>{q.cft} CFT load · {q.eta}</small></div>
                </div>
                <div className="price"><small>Total, GST included</small><p><Money v={q.total} /></p></div>
                <ul className="lines">{q.lines.map((l, i) => <motion.li key={l.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}><span>{l.label}</span><span>{inr(l.amt)}</span></motion.li>)}</ul>
                <p className="lab">Payment</p>
                <div className="pays">{(Object.keys(PAY) as (keyof typeof PAY)[]).map((k) => <button key={k} type="button" aria-pressed={pay === k} className={pay === k ? "on" : ""} onClick={() => setPay(k)}><Icon name={k} /><span><b>{PAY[k][0]}</b><small>{PAY[k][1]}</small></span></button>)}</div>
                <p className="hint">Your price is locked after a quick video call with our team.</p>
              </>
            )}

            {step === 4 && (
              <>
                <label className="field"><span>Your name</span><input value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} autoComplete="name" /></label>
                <label className="field"><span>Mobile number</span><input value={who.phone} onChange={(e) => setWho({ ...who, phone: e.target.value })} type="tel" inputMode="tel" autoComplete="tel-national" maxLength={14} /></label>
                <label className="field"><span>Anything we should know? <small>(optional)</small></span><textarea rows={3} value={who.note} onChange={(e) => setWho({ ...who, note: e.target.value })} placeholder="Gate timings, fragile items" /></label>
                <div className="summary">
                  <p><span className="place-dot from" />{from?.label}</p><p><span className="place-dot to" />{to?.label}</p>
                  <p className="muted">{HOMES[size].label} · {new Date(date + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, {SLOTS[slot]} · {PAY[pay][0]}</p>
                </div>
              </>
            )}

            {step === 5 && q && (
              <div className="done">
                <motion.svg viewBox="0 0 64 64" className="done-tick" aria-hidden="true"><motion.circle cx="32" cy="32" r="29" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} /><motion.path d="M19 33l9 9 17-19" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.5 }} /></motion.svg>
                <h1>Move booked</h1>
                <p className="muted">Booking {ref} · {inr(q.total)}</p>
                <div className="livebox"><p className="lab"><span className="dot live" />Live tracking</p>
                  <ol className="track">{TRACK.map((t, i) => <li key={t} className={i < stage ? "past" : i === stage ? "now" : ""}><i /><span>{t}</span></li>)}</ol></div>
                <div className="done-acts">
                  <a className="btn block" href={waLink(msg)} target="_blank" rel="noopener">Get updates on WhatsApp</a>
                  <a className="btn ghost block" href={`tel:+91${SITE.phone}`}>Call the desk</a>
                  <Link className="link" href="/">Back to home</Link>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {step < 5 && (
          <div className="book-bar">
            <AnimatePresence>{err && <motion.p className="err" role="alert" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{err}</motion.p>}</AnimatePresence>
            <div className="book-bar-row">
              <div className="book-total">{q ? <><b><Money v={q.total} /></b><small>{q.truck.name} · {q.eta}</small></> : <small>Price shows after pickup and drop</small>}</div>
              <button type="button" className="btn" onClick={() => go(step + 1)}>{step === 4 ? "Confirm booking" : step === 3 ? "Book this move" : "Continue"}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
