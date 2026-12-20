"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cityBySlug, roadKm } from "@/lib/cities";
import { HOMES, quote } from "@/lib/pricing";
import { inr } from "@/lib/site";

// Schematic of the main highways. Not a political map: no borders are drawn.
const X = (lon: number) => (lon - 69.5) * 36, Y = (lat: number) => (31 - lat) * 34;
const P: Record<string, [number, number]> = {
  Delhi: [77.21, 28.61], Jaipur: [75.79, 26.91], Agra: [78.01, 27.18], Lucknow: [80.95, 26.85], Varanasi: [82.97, 25.32], Patna: [85.14, 25.59],
  Ahmedabad: [72.57, 23.02], Surat: [72.83, 21.17], Mumbai: [72.88, 19.08], Pune: [73.86, 18.52], Nagpur: [79.09, 21.15], Raipur: [81.63, 21.25],
  Kolkata: [88.36, 22.57], Bhubaneswar: [85.82, 20.3], Sambalpur: [83.97, 21.47], Visakhapatnam: [83.22, 17.69], Vijayawada: [80.65, 16.51],
  Hyderabad: [78.49, 17.39], Bengaluru: [77.59, 12.97], Chennai: [80.27, 13.08], Hubballi: [75.12, 15.36], Kochi: [76.27, 9.93], Madurai: [78.12, 9.93],
};
const HUB = ["Delhi", "Mumbai", "Kolkata", "Bengaluru", "Chennai", "Hyderabad", "Pune", "Bhubaneswar"];
const NET = [
  ["Kolkata", "Bhubaneswar", "Visakhapatnam", "Vijayawada", "Chennai"], ["Delhi", "Agra", "Nagpur", "Hyderabad", "Bengaluru", "Madurai"],
  ["Delhi", "Jaipur", "Ahmedabad", "Surat", "Mumbai", "Pune", "Hubballi", "Bengaluru", "Chennai"], ["Delhi", "Lucknow", "Varanasi", "Patna", "Kolkata"],
  ["Surat", "Nagpur", "Raipur", "Sambalpur", "Bhubaneswar"], ["Pune", "Hyderabad", "Vijayawada"], ["Bengaluru", "Kochi"], ["Agra", "Lucknow"],
];
const ROUTES = [
  ["Kolkata", "Bhubaneswar", "Visakhapatnam", "Vijayawada", "Chennai", "Bengaluru"],
  ["Delhi", "Jaipur", "Ahmedabad", "Surat", "Mumbai"],
  ["Pune", "Hyderabad"],
  ["Delhi", "Lucknow", "Varanasi", "Patna", "Kolkata"],
];
const d = (r: string[]) => "M" + r.map((c) => `${X(P[c][0]).toFixed(1)} ${Y(P[c][1]).toFixed(1)}`).join("L");

export default function RouteArt() {
  const [i, setI] = useState(0);
  const path = useRef<SVGPathElement>(null), truck = useRef<SVGGElement>(null);
  const reduce = useReducedMotion();
  const r = ROUTES[i], a = cityBySlug(r[0].toLowerCase())!, b = cityBySlug(r[r.length - 1].toLowerCase())!;
  const km = roadKm(a, b), q = quote(km, HOMES.bhk2.items, {});

  useEffect(() => {
    const t = setTimeout(() => setI((n) => (n + 1) % ROUTES.length), 5200);
    return () => clearTimeout(t);
  }, [i]);

  // Drive the truck along the active route.
  useEffect(() => {
    const p = path.current, g = truck.current;
    if (!p || !g) return;
    const L = p.getTotalLength(), start = performance.now(), dur = reduce ? 1 : 3200;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      const pt = p.getPointAtLength(e * L), nx = p.getPointAtLength(Math.min(L, e * L + 1));
      g.setAttribute("transform", `translate(${pt.x} ${pt.y}) rotate(${(Math.atan2(nx.y - pt.y, nx.x - pt.x) * 180) / Math.PI})`);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [i, reduce]);

  return (
    <div className="art" aria-hidden="true">
      <svg viewBox="0 0 720 790" className="art-map">
        <defs><pattern id="g" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#E4E0D6" strokeWidth="1" /></pattern></defs>
        <rect width="720" height="790" fill="url(#g)" />
        {NET.map((n, k) => <path key={k} d={d(n)} className="art-net" />)}
        <motion.path key={"r" + i} ref={path} d={d(r)} className="art-route" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0 : 3.2, ease: "easeInOut" }} />
        {Object.entries(P).map(([n, [lo, la]]) => {
          const hub = HUB.includes(n), on = n === r[0] || n === r[r.length - 1];
          return (
            <g key={n} className={on ? "art-on" : ""}>
              {on && <circle cx={X(lo)} cy={Y(la)} r="18" className="art-pulse" />}
              <circle cx={X(lo)} cy={Y(la)} r={hub ? 6.5 : 4} className={hub ? "art-hub" : "art-dot"} />
              {hub && <text x={X(lo) + (n === "Mumbai" || n === "Bengaluru" ? -12 : 12)} y={Y(la) + 5} textAnchor={n === "Mumbai" || n === "Bengaluru" ? "end" : "start"}>{n}</text>}
            </g>
          );
        })}
        <g ref={truck} className="art-truck"><rect x="-15" y="-9" width="22" height="18" rx="3" /><path d="M7 -7h6l5 6v8H7z" /></g>
      </svg>
      <AnimatePresence mode="wait">
        <motion.div key={i} className="art-card" initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}>
          <div className="art-route-name"><b>{a.name}</b><span className="art-arrow" /><b>{b.name}</b></div>
          <div className="art-meta"><span><small>Distance</small>{km.toLocaleString("en-IN")} km</span><span><small>On road</small>{q.eta}</span><span><small>2 BHK from</small>{inr(q.total)}</span></div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
