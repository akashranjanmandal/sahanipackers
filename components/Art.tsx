/* Illustrations and icons, drawn in the brand palette. */

const I: Record<string, React.ReactNode> = {
  bed: <path d="M3 18v-7h18v7M3 14h18M6 11V8h5v3M13 11V8h5v3M3 18v2M21 18v2" />,
  sbed: <path d="M6 19v-8h12v8M6 15h12M8 11V8.5h8V11M6 19v1.5M18 19v1.5" />,
  ward: <><rect x="5" y="3" width="14" height="17" rx="1" /><path d="M12 3v17M10.3 11v2M13.7 11v2M7 20v1.5M17 20v1.5" /></>,
  sofa: <path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 11h3v4h12v-4h3v6H3zM5 17v2M19 17v2" />,
  dining: <path d="M4 10h16M6 10v9M18 10v9M2 7v12M22 7v12M2 15h3M19 15h3" />,
  table: <path d="M3 9h18M5 9v10M19 9v10M13 9v6h6" />,
  fridge: <><rect x="6" y="2" width="12" height="20" rx="2" /><path d="M6 9h12M9 5v2M9 12v3" /></>,
  wm: <><rect x="4" y="3" width="16" height="18" rx="2" /><circle cx="12" cy="13.5" r="4.5" /><path d="M4 7h16M7 5h.01" /></>,
  ac: <><rect x="2" y="5" width="20" height="8" rx="2" /><path d="M5 10h14M7 16v2M12 16v3M17 16v2" /></>,
  tv: <><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M9 20h6M12 16v4" /></>,
  pc: <><rect x="3" y="4" width="18" height="12" rx="1" /><path d="M8 20h8M12 16v4M6 13h3" /></>,
  carton: <path d="M3 8l9-4 9 4v9l-9 4-9-4zM3 8l9 4 9-4M12 12v9M7.5 6l9 4" />,
  bag: <><rect x="4" y="8" width="16" height="12" rx="2" /><path d="M9 8V5h6v3M4 13h16" /></>,
  desk: <><rect x="8" y="3" width="8" height="5" rx=".5" /><path d="M12 8v2M3 10h18M5 10v10M19 10v10" /></>,
  chair: <path d="M7 3h10v8H7zM6 11h12M12 11v5M8 20l4-4 4 4" />,
  rack: <><rect x="6" y="2" width="12" height="20" rx="1" /><path d="M6 7h12M6 12h12M6 17h12M9 4.5h.01M9 9.5h.01M9 14.5h.01" /></>,
  bike: <><circle cx="5.5" cy="16" r="3.5" /><circle cx="18.5" cy="16" r="3.5" /><path d="M5.5 16l4-6h5l4 6M9.5 10H7M14.5 10l1.5-3h2.5" /></>,
  car: <><path d="M3 16v-3l2.5-4.5h11L20 13l1 3z" /><circle cx="7" cy="16.5" r="2" /><circle cx="17" cy="16.5" r="2" /><path d="M6.5 12.5h11" /></>,
  cycle: <><circle cx="5.5" cy="16" r="3.5" /><circle cx="18.5" cy="16" r="3.5" /><path d="M5.5 16L9 9h6l3.5 7M12 16L9 9M15 9l-1-3h-2" /></>,
  // services, add-ons, payment, slots
  home: <path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z" />,
  office: <path d="M4 21V5h10v16M14 10h6v11M7 8h4M7 12h4M7 16h4M2 21h20" />,
  vehicle: <><path d="M3 16v-3l2.5-4.5h11L20 13l1 3z" /><circle cx="7" cy="16.5" r="2" /><circle cx="17" cy="16.5" r="2" /></>,
  truck: <><path d="M2 6h12v10H2zM14 9h4.5l3.5 3.5V16h-8z" /><circle cx="6" cy="17" r="2" /><circle cx="18" cy="17" r="2" /></>,
  packing: <path d="M3 8l9-4 9 4v9l-9 4-9-4zM3 8l9 4 9-4M12 12v9M8 6l8 4v3" />,
  assembly: <path d="M14.5 6.5a4 4 0 0 0-5 5L3 18l3 3 6.5-6.5a4 4 0 0 0 5-5L15 12l-3-3z" />,
  unpack: <path d="M3 10l9 4 9-4v8l-9 4-9-4zM3 10l3-5 9 4M21 10l-3-5-6 3" />,
  cod: <><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="3" /><path d="M6 9.5v5M18 9.5v5" /></>,
  upi: <><rect x="6" y="2" width="12" height="20" rx="2.5" /><path d="M10 18h4M9.5 8l2.5 5 2.5-5" /></>,
  card: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h4" /></>,
  am: <path d="M12 3v3M4.2 7.2l2 2M19.8 7.2l-2 2M3 16h18M6 16a6 6 0 0 1 12 0M8 20h8" />,
  mid: <><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></>,
  pm: <path d="M3 16h18M7 16a5 5 0 0 1 10 0M12 7v3M5.5 10l1.5 1.5M18.5 10L17 11.5M10 20l2-2 2 2" />,
  pin: <><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  shield: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5" />,
  phone: <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" />,
  rupee: <path d="M6 4h12M6 9h12M9 4c6 0 6 9 0 9H6l8 8" />,
  india: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
};

export function Icon({ name, className = "ic" }: { name: string; className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true">{I[name] ?? I.carton}</svg>;
}

/** Building whose size grows with the home: windows = rooms. */
export function SizeArt({ size }: { size: string }) {
  const n: Record<string, number> = { few: 0, rk1: 1, bhk1: 2, bhk2: 3, bhk3: 4, bhk4: 6, off10: 4, off25: 8 };
  if (size === "bike" || size === "car" || size === "mini") return <Icon name={size === "mini" ? "truck" : size} className="size-ic" />;
  const k = n[size] ?? 2, cols = Math.min(3, Math.max(1, Math.ceil(k / 2))), rows = Math.max(1, Math.ceil(k / cols));
  const w = 16 + cols * 12, h = 12 + rows * 11, x = (64 - w) / 2, y = 54 - h;
  if (!k) return <svg viewBox="0 0 64 56" className="size-art" aria-hidden="true"><path className="f-wash" d="M14 34l18-8 18 8v14l-18 8-18-8z" /><path d="M14 34l18 8 18-8M32 42v14" /><path className="f-amber" d="M26 29l12 5v4l-12-5z" /></svg>;
  const office = size.startsWith("off");
  return (
    <svg viewBox="0 0 64 56" className="size-art" aria-hidden="true">
      {!office && <path className="f-amber" d={`M${x - 4} ${y + 2}L32 ${y - 12}L${x + w + 4} ${y + 2}z`} />}
      <rect className="f-paper" x={x} y={y} width={w} height={h} />
      {Array.from({ length: k }, (_, i) => <rect key={i} className={i === 0 ? "f-amber-l" : "f-wash"} x={x + 6 + (i % cols) * 12} y={y + 5 + Math.floor(i / cols) * 11} width="8" height="7" />)}
      <path d="M4 54h56" />
    </svg>
  );
}

/** Side view of a truck, drawn to scale by body length. */
export function TruckArt({ ft, className = "truck-art" }: { ft: number; className?: string }) {
  const L = ft * 6, W = L + 42;
  return (
    <svg viewBox={`0 0 ${W} 46`} className={className} style={{ width: `${(W / 162) * 100}%` }} aria-hidden="true">
      <rect className="f-wash" x="2" y="4" width={L} height="28" rx="2" />
      <path className="f-paper" d={`M${L + 4} 12h20l14 12v8H${L + 4}z`} /><path d={`M${L + 9} 15h13l8 8H${L + 9}z`} />
      <circle className="f-ink" cx="14" cy="36" r="6" />{ft > 14 && <circle className="f-ink" cx="30" cy="36" r="6" />}<circle className="f-ink" cx={L + 22} cy="36" r="6" />
    </svg>
  );
}

/** Service scenes for the landing cards. */
export function Scene({ kind }: { kind: string }) {
  const box = (x: number, y: number, s = 22, c = "f-wash") => <g key={`${x}${y}`}><rect className={c} x={x} y={y} width={s} height={s * 0.8} /><path d={`M${x + s / 2} ${y}v${s * 0.3}`} /></g>;
  const ground = <path d="M0 140h280" />;
  if (kind === "home") return (
    <svg viewBox="0 0 280 150" className="scene" aria-hidden="true">
      <circle className="f-sun" cx="236" cy="34" r="16" />
      <path className="f-amber" d="M40 70l58-44 58 44z" /><rect className="f-paper" x="52" y="70" width="92" height="70" /><rect className="f-ink" x="86" y="100" width="24" height="40" /><rect className="f-wash" x="62" y="82" width="18" height="16" /><rect className="f-wash" x="116" y="82" width="18" height="16" />
      <g className="bob">{box(172, 104, 30)}{box(206, 104, 30, "f-amber-l")}{box(188, 80, 28)}</g>
      {ground}
    </svg>
  );
  if (kind === "office") return (
    <svg viewBox="0 0 280 150" className="scene" aria-hidden="true">
      <rect className="f-paper" x="36" y="22" width="82" height="118" />{Array.from({ length: 12 }, (_, i) => <rect key={i} className={i === 4 ? "f-amber-l" : "f-wash"} x={46 + (i % 3) * 22} y={32 + Math.floor(i / 3) * 24} width="14" height="14" />)}
      <rect className="f-paper" x="118" y="60" width="44" height="80" />
      <g className="bob"><rect className="f-ink" x="190" y="78" width="46" height="30" rx="2" /><rect className="f-wash" x="194" y="82" width="38" height="22" /><path d="M213 108v10M200 118h26" /><path d="M176 124h76M182 124v16M246 124v16" /></g>
      {ground}
    </svg>
  );
  if (kind === "vehicle") return (
    <svg viewBox="0 0 280 150" className="scene" aria-hidden="true">
      <path className="f-paper" d="M20 104h170v18H20z" /><path className="f-paper" d="M190 76h40l26 28v18h-66z" /><path d="M200 84h26l16 18h-42z" />
      <g className="bob"><path className="f-amber" d="M40 100v-12l14-14h52l18 14h22v12z" /><path className="f-wash" d="M60 78h18v10H54zM84 78h18l10 10H84z" /><circle className="f-ink" cx="64" cy="100" r="8" /><circle className="f-ink" cx="124" cy="100" r="8" /></g>
      <g className="spin"><circle className="f-ink" cx="56" cy="128" r="11" /><circle className="f-ink" cx="160" cy="128" r="11" /><circle className="f-ink" cx="226" cy="128" r="11" /></g>
      {ground}
    </svg>
  );
  return (
    <svg viewBox="0 0 280 150" className="scene" aria-hidden="true">
      <path className="f-paper" d="M30 92h130v30H30z" /><path className="f-paper" d="M160 66h46l28 30v26h-74z" /><path d="M170 74h30l18 20h-48z" />
      <g className="bob">{box(40, 70, 26)}{box(70, 70, 26, "f-amber-l")}{box(100, 70, 26)}{box(56, 48, 24)}{box(86, 48, 24)}</g>
      <circle className="f-ink" cx="62" cy="128" r="12" /><circle className="f-ink" cx="206" cy="128" r="12" />
      {ground}
    </svg>
  );
}
