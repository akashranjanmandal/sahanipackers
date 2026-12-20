"use client";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { localCities, reverse, search, type Place } from "./geo";

export default function PlaceInput({ kind, value, onChange, label }: { kind: "from" | "to"; value: Place | null; onChange: (p: Place | null) => void; label: string }) {
  const id = useId();
  const [q, setQ] = useState(value?.label ?? "");
  const [list, setList] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [act, setAct] = useState(-1);
  const [busy, setBusy] = useState(false);
  const typed = useRef(false);

  useEffect(() => { if (!typed.current) setQ(value ? value.label : ""); }, [value]);

  useEffect(() => {
    if (!typed.current) return;
    const s = q.trim(), local = localCities(s);
    setList(local); setAct(-1);
    if (s.length < 3) return;
    const ac = new AbortController();
    const t = setTimeout(async () => {
      setBusy(true);
      try {
        const r = await search(s, ac.signal);
        setList([...local, ...r.filter((p) => !local.some((l) => l.label === p.label))].slice(0, 7));
      } catch {} finally { setBusy(false); }
    }, 280);
    return () => { clearTimeout(t); ac.abort(); };
  }, [q]);

  const pick = (p: Place) => { typed.current = false; onChange(p); setQ(p.label); setOpen(false); };
  const here = () => navigator.geolocation?.getCurrentPosition(async (pos) => { setBusy(true); pick(await reverse(pos.coords.latitude, pos.coords.longitude)); setBusy(false); }, () => setBusy(false), { timeout: 8000 });

  function key(e: React.KeyboardEvent) {
    if (!open || !list.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setAct((a) => (a + 1) % list.length); }
    if (e.key === "ArrowUp") { e.preventDefault(); setAct((a) => (a - 1 + list.length) % list.length); }
    if (e.key === "Enter" && act >= 0) { e.preventDefault(); pick(list[act]); }
    if (e.key === "Escape") setOpen(false);
  }

  return (
    <div className={`place ${kind}`}>
      <span className={`place-dot ${kind}`} aria-hidden="true" />
      <label className="place-l" htmlFor={id}>{label}</label>
      <input id={id} role="combobox" aria-expanded={open && list.length > 0} aria-controls={`${id}-l`} aria-autocomplete="list" aria-activedescendant={act >= 0 ? `${id}-${act}` : undefined}
        value={q} placeholder={kind === "from" ? "Search area, building or city" : "Where to?"} autoComplete="off"
        onChange={(e) => { typed.current = true; setQ(e.target.value); setOpen(true); if (value) onChange(null); }}
        onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} onKeyDown={key} />
      {value && <p className="place-sub">{value.sub}</p>}
      {busy && <span className="place-spin" aria-label="Searching" />}
      {kind === "from" && !value && <button type="button" className="place-here" onClick={here}>Use my location</button>}
      <AnimatePresence>
        {open && list.length > 0 && (
          <motion.ul id={`${id}-l`} role="listbox" className="place-list" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            {list.map((p, i) => (
              <li key={`${p.label}${p.lat}`} id={`${id}-${i}`} role="option" aria-selected={i === act} className={i === act ? "on" : ""} onMouseDown={(e) => { e.preventDefault(); pick(p); }}>
                <b>{p.label}</b><small>{p.sub}</small>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
