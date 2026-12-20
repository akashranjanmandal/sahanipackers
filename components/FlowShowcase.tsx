"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import Link from "next/link";

const STEPS = [
  ["Drop two pins", "Search your address or pin it on the map."],
  ["Pick a date", "Choose the day, time and size of home."],
  ["Add your items", "Tap plus or minus. The truck size follows."],
  ["See the price", "One clear number before you book."],
  ["Track the truck", "Follow your goods to the new door."],
];
const DUR = 4200;

function Screen({ i }: { i: number }) {
  if (i === 0) return (
    <div className="sc sc-map">
      <div className="sc-addr"><span className="pin-a" />Salt Lake, Kolkata</div>
      <div className="sc-addr"><span className="pin-b" />Whitefield, Bengaluru</div>
      <svg viewBox="0 0 240 260" className="sc-roads"><path d="M0 60h240M0 150h240M70 0v260M170 0v260M0 230l240-90" /><motion.path d="M60 70C120 70 110 170 180 200" className="sc-route" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, delay: 0.3 }} /></svg>
      <motion.span className="sc-pin a" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} />
      <motion.span className="sc-pin b" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.5 }} />
      <div className="sc-tag">Intercity · 1,870 km</div>
    </div>
  );
  if (i === 1) return (
    <div className="sc">
      <p className="sc-h">When?</p>
      <div className="sc-days">{["Mon 22", "Tue 23", "Wed 24", "Thu 25"].map((d, k) => <motion.span key={d} className={k === 2 ? "on" : ""} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 * k }}>{d.split(" ")[0]}<b>{d.split(" ")[1]}</b></motion.span>)}</div>
      <p className="sc-h">Home size</p>
      <div className="sc-grid">{["1 RK", "1 BHK", "2 BHK", "3 BHK"].map((s, k) => <motion.span key={s} className={k === 2 ? "on" : ""} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3 + 0.08 * k }}>{s}</motion.span>)}</div>
    </div>
  );
  if (i === 2) return (
    <div className="sc">
      <p className="sc-h">Your items</p>
      {[["Double bed", 2], ["Wardrobe", 2], ["Refrigerator", 1], ["Carton box", 28]].map(([n, c], k) => (
        <motion.div key={n} className="sc-item" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 * k }}>
          <span>{n}</span><span className="sc-step"><i>−</i><b>{c}</b><i className="plus">+</i></span>
        </motion.div>
      ))}
      <motion.div className="sc-cft" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>507 CFT · Eicher 17 ft</motion.div>
    </div>
  );
  if (i === 3) return (
    <div className="sc">
      <div className="sc-truck"><svg viewBox="0 0 120 50"><rect x="2" y="6" width="74" height="32" rx="3" /><path d="M78 16h18l14 12v10H78z" /><circle cx="22" cy="42" r="6" /><circle cx="94" cy="42" r="6" /></svg><span>Eicher 17 ft<small>Best fit for 507 CFT</small></span></div>
      <motion.p className="sc-price" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 18 }}>₹58,240</motion.p>
      <p className="sc-small">GST included · 5 to 6 days</p>
      <motion.span className="sc-btn" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>Book now</motion.span>
    </div>
  );
  return (
    <div className="sc sc-map">
      <svg viewBox="0 0 240 260" className="sc-roads"><path d="M0 60h240M0 150h240M70 0v260M170 0v260" /><path d="M40 220C80 120 160 160 200 40" className="sc-route done" /></svg>
      <motion.span className="sc-van" initial={{ offsetDistance: "0%" }} animate={{ offsetDistance: "70%" }} transition={{ duration: 3, ease: "easeInOut" }} style={{ offsetPath: "path('M40 220C80 120 160 160 200 40')" }} />
      <div className="sc-status">
        {["Packed and sealed", "On highway", "Arriving"].map((s, k) => <motion.span key={s} className={k < 2 ? "done" : ""} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + 0.5 * k }}>{s}</motion.span>)}
      </div>
    </div>
  );
}

export default function FlowShowcase() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.35 });
  const run = seen && !paused;

  useEffect(() => {
    if (!run) return;
    const t = setTimeout(() => setI((n) => (n + 1) % STEPS.length), DUR);
    return () => clearTimeout(t);
  }, [i, run]);

  return (
    <div className="flow" ref={ref} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <ol className="flow-steps">
        {STEPS.map(([t, s], k) => (
          <li key={t}>
            <button type="button" onClick={() => setI(k)} aria-current={k === i ? "step" : undefined} className={k === i ? "on" : ""}>
              <span className="flow-n">{k + 1}</span>
              <span><b>{t}</b><span className="flow-s">{s}</span></span>
              <span className="flow-bar" aria-hidden="true">{k === i && <motion.i key={i + String(run)} initial={{ scaleX: 0 }} animate={{ scaleX: run ? 1 : 0.0001 }} transition={{ duration: run ? DUR / 1000 : 0, ease: "linear" }} />}</span>
            </button>
          </li>
        ))}
        <li className="flow-cta"><Link className="btn" href="/book/">Book your move<span className="arr" aria-hidden="true">→</span></Link></li>
      </ol>
      <div className="phone" aria-hidden="true">
        <div className="phone-notch" />
        <div className="phone-top"><span>{STEPS[i][0]}</span><span className="phone-dots">{STEPS.map((_, k) => <i key={k} className={k <= i ? "on" : ""} />)}</span></div>
        <AnimatePresence mode="wait">
          <motion.div key={i} className="phone-screen" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}>
            <Screen i={i} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
