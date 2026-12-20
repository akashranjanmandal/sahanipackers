/* Shared logic: data, PIN zones, price engine, storage, share links. No network calls. */
window.SPM = (() => {
  // ---------- data (published file, or newer unsaved edits made in admin on this browser)
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const draft = read("spm.data", null);
  const D = draft && draft.updated > window.SPM_DATA.updated ? draft : structuredClone(window.SPM_DATA);

  // ---------- helpers
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const r100 = n => Math.round(n / 100) * 100;
  const iso = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
  const day = s => s ? new Date(s + "T00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "Date open";
  const when = t => new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  const tel = p => "+91 " + p.slice(0, 5) + " " + p.slice(5);
  const wa = (p, text) => `https://wa.me/91${p}?text=${encodeURIComponent(text)}`;

  // ---------- PIN zones: first 3 digits for cities, first 2 for the rest of the postal circle
  const Z3 = {};
  `110 Delhi 28.61 77.21|121 Faridabad 28.41 77.31|122 Gurugram 28.46 77.03|201 Noida/Ghaziabad 28.6 77.4|160 Chandigarh 30.73 76.78|141 Ludhiana 30.9 75.86|143 Amritsar 31.63 74.87|171 Shimla 31.1 77.17|180 Jammu 32.73 74.86|190 Srinagar 34.08 74.8|194 Ladakh 34.16 77.58
208 Kanpur 26.45 80.33|211 Prayagraj 25.44 81.85|221 Varanasi 25.32 82.97|226 Lucknow 26.85 80.95|248 Dehradun 30.32 78.03|249 Haridwar 29.95 78.16|263 Nainital 29.38 79.46|282 Agra 27.18 78.01
302 Jaipur 26.91 75.79|313 Udaipur 24.58 73.71|342 Jodhpur 26.24 73.02|380 Ahmedabad 23.02 72.57|382 Gandhinagar 23.22 72.65|390 Vadodara 22.31 73.18|395 Surat 21.17 72.83|360 Rajkot 22.3 70.8
400 Mumbai 19.08 72.88|401 Vasai/Palghar 19.4 72.83|403 Goa 15.4 73.9|410 Panvel/Lonavala 18.95 73.2|411 Pune 18.52 73.86|412 Pune~district 18.6 74.0|421 Kalyan/Bhiwandi 19.24 73.13|422 Nashik 20 73.79|431 Sambhajinagar 19.88 75.34|440 Nagpur 21.15 79.09
452 Indore 22.72 75.86|462 Bhopal 23.26 77.41|482 Jabalpur 23.18 79.95|490 Bhilai/Durg 21.19 81.35|492 Raipur 21.25 81.63|495 Bilaspur 22.08 82.14
500 Hyderabad 17.39 78.49|501 Hyderabad~outskirts 17.25 78.3|502 Sangareddy 17.6 78.1|506 Warangal 17.97 79.59|517 Tirupati 13.63 79.42|520 Vijayawada 16.51 80.65|522 Guntur 16.3 80.44|530 Visakhapatnam 17.69 83.22
560 Bengaluru 12.97 77.59|562 Bengaluru~rural 13.15 77.6|570 Mysuru 12.3 76.64|575 Mangaluru 12.87 74.84|580 Hubballi-Dharwad 15.36 75.12|590 Belagavi 15.85 74.5
600 Chennai 13.08 80.27|603 Chengalpattu 12.69 79.98|605 Puducherry 11.94 79.8|620 Tiruchirappalli 10.79 78.7|625 Madurai 9.93 78.12|641 Coimbatore 11.02 76.96|673 Kozhikode 11.26 75.78|682 Kochi 9.93 76.27|695 Thiruvananthapuram 8.52 76.94
700 Kolkata 22.57 88.36|711 Howrah 22.59 88.3|712 Hooghly 22.9 88.3|713 Durgapur/Bardhaman 23.5 87.4|721 Kharagpur 22.33 87.32|734 Siliguri 26.71 88.43|737 Sikkim 27.33 88.61|744 Andaman~and~Nicobar 11.67 92.74
751 Bhubaneswar 20.3 85.82|752 Puri/Khordha 19.9 85.75|753 Cuttack 20.46 85.88|754 Cuttack~district 20.4 86.3|756 Balasore 21.49 86.93|759 Angul/Dhenkanal 20.84 85.2|760 Berhampur 19.31 84.79|768 Sambalpur 21.47 83.97|769 Rourkela 22.26 84.85
781 Guwahati 26.14 91.74|795 Manipur 24.82 93.94|796 Mizoram 23.73 92.72|797 Nagaland 25.67 94.11|799 Tripura 23.83 91.28|800 Patna 25.59 85.14|826 Dhanbad 23.8 86.43|831 Jamshedpur 22.8 86.2|834 Ranchi 23.34 85.31`
    .split(/[|\n]/).forEach(r => { const [p, n, a, o] = r.trim().split(" "); Z3[p] = { city: n.replace(/~/g, " "), lat: +a, lon: +o }; });
  const Z2 = {};
  `12 Haryana 28.9 76.6|13 Haryana 29.9 76.9|14 Punjab 31 75.6|15 Punjab 30.2 74.9|16 Punjab 30.7 76.7|17 Himachal~Pradesh 31.7 76.9|18 Jammu~region 32.8 75|19 Kashmir~valley 34 74.8|20 Uttar~Pradesh~west 27.9 78.1|21 Uttar~Pradesh~south 25.5 81|22 Uttar~Pradesh~central 26.6 82|23 Uttar~Pradesh~east 25.6 83.5|24 Uttar~Pradesh~north 28.9 78.8|25 Uttar~Pradesh~west 29 77.7|26 Uttar~Pradesh~north 28 80|27 Uttar~Pradesh~east 26.9 83.4|28 Uttar~Pradesh~south-west 26.6 78.7|30 Rajasthan~east 26.6 75.5|31 Rajasthan~south 24.9 74.3|32 Rajasthan~south-east 25.8 76.4|33 Rajasthan~north 28.2 74.5|34 Rajasthan~west 26.2 72.8|36 Saurashtra 22.2 70.6|37 Kutch 23.2 69.7|38 Gujarat~north 23.3 72.5|39 Gujarat~south 21.4 73.1|40 Maharashtra~coast 18.7 73|41 Maharashtra~west 17.9 74.5|42 Maharashtra~north 20.3 74.6|43 Marathwada 19.2 76.2|44 Vidarbha 20.8 78.4|45 Madhya~Pradesh~west 22.8 75.6|46 Madhya~Pradesh~central 23.2 77.6|47 Madhya~Pradesh~north 25 78.4|48 Madhya~Pradesh~east 23.8 80.5|49 Chhattisgarh 21.3 81.9|50 Telangana 17.9 79|51 Andhra~Pradesh~south 14.6 78.4|52 Andhra~Pradesh~central 16 80.2|53 Andhra~Pradesh~north 17.6 82.6|56 Karnataka~south 13.1 77.2|57 Karnataka~coast~and~Malnad 13.2 75.6|58 Karnataka~north 15.6 75.7|59 Karnataka~north-west 16.1 74.9|60 Tamil~Nadu~north 12.3 79.5|61 Cauvery~delta 10.8 79.4|62 Tamil~Nadu~south 9.2 77.9|63 Tamil~Nadu~west 11.8 78.2|64 Kongu~region 11 77.2|67 Kerala~north 11.5 75.8|68 Kerala~central 10 76.5|69 Kerala~south 8.9 76.7|70 Kolkata~region 22.6 88.4|71 West~Bengal~south 22.9 87.9|72 West~Bengal~south-west 22.8 87.1|73 West~Bengal~north 25.7 88.4|74 West~Bengal~east 23.3 88.5|75 Odisha~coast 20.5 86|76 Odisha~south~and~west 19.9 83.7|77 Odisha~north-west 21.4 84|78 Assam 26.4 92.8|79 North-East~hills 25.6 92.5|80 Bihar~south 25.4 84.8|81 Bihar/Jharkhand~east 24.8 86.5|82 Bihar/Jharkhand~central 24.2 85.4|83 Jharkhand 23 85.4|84 Bihar~north 26.2 85.5|85 Bihar~east 25.7 87`
    .split("|").forEach(r => { const [p, n, a, o] = r.split(" "); Z2[p] = { city: n.replace(/~/g, " "), lat: +a, lon: +o }; });

  const HUBS = { Kolkata: "700", Bhubaneswar: "751", "Delhi NCR": "110", Mumbai: "400", Pune: "411", Bengaluru: "560", Hyderabad: "500", Chennai: "600" };
  const CALL_FIRST = { 194: "Ladakh roads open by season", 744: "the Andamans need a sea leg", 795: "hill permits vary by week", 796: "hill permits vary by week", 797: "hill permits vary by week" };

  function km(a, b) {
    const R = Math.PI / 180, x = Math.sin((b.lat - a.lat) * R / 2) ** 2 + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.sin((b.lon - a.lon) * R / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(x)) * 1.27; // straight line to highway distance
  }
  function pin(p) {
    p = String(p || "");
    if (!/^[1-9]\d{5}$/.test(p)) return null;
    if (p[0] === "9") return { pin: p, army: true, city: "Army Post Office", mode: "call", why: "APO addresses need a civil pickup point" };
    const z = Z3[p.slice(0, 3)] || Z2[p.slice(0, 2)];
    if (!z) return null;
    const p3 = p.slice(0, 3), [hub, hk] = Object.entries(HUBS).map(([n, k]) => [n, km(z, Z3[k])]).sort((a, b) => a[1] - b[1])[0];
    return { ...z, pin: p, hub, hubKm: Math.round(hk), mode: CALL_FIRST[p3] ? "call" : D.directPins.includes(p3) ? "direct" : "hub", why: CALL_FIRST[p3] };
  }
  function distance(a, b) {
    const A = pin(a), B = pin(b);
    if (!A || !B || A.army || B.army) return null;
    const d = km(A, B);
    if (d < 10) return A.pin === B.pin ? 5 : 14; // same postal zone: typical in-city run
    return Math.round(d / (d > 100 ? 10 : 1)) * (d > 100 ? 10 : 1);
  }

  // ---------- goods
  const ITEMS = { bed: ["Double bed with mattress", 70], sbed: ["Single bed with mattress", 40], ward: ["Wardrobe or almirah", 45], sofa: ["Three-seat sofa", 45], chair1: ["Armchair", 20], dining: ["Dining table, four chairs", 35], fridge: ["Refrigerator", 30], wm: ["Washing machine", 18], tv: ["Television", 10], ac: ["Split AC, both units", 15], table: ["Study or office table", 20], desk: ["Workstation with PC", 25], ochair: ["Office chair", 12], rack: ["Server rack", 40], cycle: ["Bicycle", 15], plant: ["Potted plant", 4], carton: ["Carton, medium", 3] };
  const SIZES = {
    home: { rk1: ["1 RK", { sbed: 1, fridge: 1, table: 1, carton: 12 }], bhk1: ["1 BHK", { bed: 1, ward: 1, sofa: 1, fridge: 1, wm: 1, tv: 1, carton: 15 }], bhk2: ["2 BHK", { bed: 2, ward: 2, sofa: 1, chair1: 1, dining: 1, fridge: 1, wm: 1, tv: 1, ac: 1, table: 1, carton: 28 }], bhk3: ["3 BHK", { bed: 3, ward: 3, sofa: 1, chair1: 2, dining: 1, fridge: 1, wm: 1, tv: 2, ac: 3, table: 2, carton: 45 }], bhk4: ["4 BHK", { bed: 4, ward: 4, sofa: 2, chair1: 2, dining: 1, fridge: 2, wm: 1, tv: 3, ac: 4, table: 3, carton: 65 }] },
    office: { s10: ["10 seats", { desk: 10, ochair: 12, carton: 20 }], s25: ["25 seats", { desk: 25, ochair: 30, rack: 1, carton: 50 }], s50: ["50 seats", { desk: 50, ochair: 60, rack: 2, carton: 100 }] },
    vehicle: { bike: ["Two-wheeler", {}], car: ["Hatchback or sedan", {}], suv: ["SUV or MUV", {}] },
    goods: { g1: ["A few pieces", { table: 1, carton: 10 }], g2: ["Half a pickup", { ward: 1, fridge: 1, carton: 10 }], g3: ["Full pickup", { bed: 1, ward: 1, fridge: 1, carton: 15 }] }
  };
  const SERVICES = { home: "House shifting", office: "Office move", vehicle: "Car or bike", goods: "Truck only" };
  const PACKS = { none: "No packing", basic: "Basic", standard: "Standard", full: "Full" };
  const COVERS = { none: "No cover", declared: "Declared value", allrisk: "All-risk" };
  const SLOTS = { am: "7 to 10 am", mid: "10 am to 1 pm", pm: "2 to 5 pm" };
  const cftOf = items => Object.entries(items || {}).reduce((s, [k, n]) => s + (ITEMS[k] ? ITEMS[k][1] * n : 0), 0);
  const isPeak = d => { const n = +String(d || "").slice(8, 10); return n >= 27 || (n > 0 && n <= 3); };

  // ---------- price engine, used by the home page, booking flow and admin alike
  function estimate(b) {
    const R = D.rates, k = distance(b.from, b.to);
    if (k == null) return null;
    const local = k <= 60, lines = [], add = (key, label, amt, note) => { if (amt > 0) lines.push({ key, label, amt: Math.round(amt), note }); };
    let cft = cftOf(b.items) || 0, truck = null, trips = 1, shared = false;
    if (b.service === "vehicle") {
      const v = ["bike", "car", "suv"].includes(b.size) ? b.size : "bike";
      add("truck", v === "bike" ? "Bike carrier" : "Car carrier", R[v + "Base"] + k * R[v + "PerKm"], `${k.toLocaleString("en-IN")} km, clamped and strapped`);
    } else {
      const fits = t => t.cft * 0.9 >= cft, last = D.trucks[D.trucks.length - 1];
      truck = D.trucks.find(t => t.id === b.truck && (fits(t) || t === last)) || D.trucks.find(fits) || last;
      trips = Math.max(1, Math.ceil(cft / (truck.cft * 0.9)));
      shared = b.mode === "shared" && k > 250 && b.service !== "goods";
      const t = shared ? Math.max(R.sharedMin, cft * k * R.sharedPerCftKm) : local ? (truck.base + k * truck.kmLocal) * trips : Math.max(truck.base, k * truck.kmLong) * trips;
      add("truck", shared ? "Shared truck space" : trips > 1 ? `${trips} × ${truck.name}` : truck.name, t, `${k.toLocaleString("en-IN")} km, ${shared ? cft + " CFT of a sealed partition" : "dedicated to you"}`);
      const pk = b.pack || "standard";
      if (pk !== "none") add("pack", `Packing, ${PACKS[pk].toLowerCase()} grade`, cft * R["pack" + PACKS[pk]], `${cft} CFT, material and packers`);
      if (b.service !== "goods" || b.loaders) add("labour", "Loading and unloading", cft * R.labourPerCft, "Crew at both ends");
      const fl = (b.liftFrom ? 0 : +b.floorFrom || 0) + (b.liftTo ? 0 : +b.floorTo || 0);
      if (b.service !== "goods" || b.loaders) add("floor", "Stair carry", cft * fl * R.floorPerCft, `${fl} floor${fl > 1 ? "s" : ""} without lift`);
    }
    if (isPeak(b.date)) add("peak", "Month-end demand", lines.filter(l => l.key === "truck" || l.key === "labour").reduce((s, l) => s + l.amt, 0) * R.peakPct / 100, `${R.peakPct}% on truck and crew, 27th to 3rd`);
    const val = Math.max(0, +b.value || 0);
    if (b.cover === "declared") add("cover", "Declared value cover", val * R.coverDeclaredPct / 100, `${R.coverDeclaredPct}% of ${inr(val)}`);
    if (b.cover === "allrisk") add("cover", "All-risk policy", val * R.coverAllRiskPct / 100, `${R.coverAllRiskPct}% of ${inr(val)}`);
    const sub = lines.reduce((s, l) => s + l.amt, 0);
    add("gst", `GST at ${R.gstPct}%`, sub * R.gstPct / 100, "On a tax invoice");
    const total = lines.reduce((s, l) => s + l.amt, 0);
    const d = Math.ceil(k / 400), days = local ? "Same day" : shared ? `${d + 3} to ${d + 6} days` : d <= 1 ? "1 to 2 days" : `${d} to ${d + 1} days`;
    return { km: k, local, cft, truck, trips, shared, lines, total, low: r100(total * 0.93), high: r100(total * 1.1), days };
  }

  // ---------- milestones
  const STAGES = [
    ["Request received", "We call you back to fix the survey time."],
    ["Video survey", "A walk through every room on a WhatsApp video call. The price is fixed after this."],
    ["Barcode inventory and LR", "Every carton gets a numbered label. The same numbers go on your lorry receipt."],
    ["Seal lock", "The truck door is closed with a numbered seal. You get a photo of the number."],
    ["Highway checkpoint", "Your move manager reports position and revised arrival."],
    ["Unpacked and cleared", "You cut the seal, tick the list, and we take the packing waste away."]
  ];

  // ---------- bookings. Every value from a link or file passes through clean()
  const str = (v, n = 120) => typeof v === "string" || typeof v === "number" ? String(v).slice(0, n) : "";
  const num = (v, max = 1e8) => Math.min(max, Math.max(0, Number(v) || 0));
  const one = (v, set, d) => Object.hasOwn(set, v) ? v : d;
  function clean(x) {
    x = x && typeof x === "object" ? x : {};
    const service = one(x.service, SERVICES, "home"), items = {};
    for (const k in ITEMS) { const n = Math.floor(num(x.items?.[k], 999)); if (n) items[k] = n; }
    return {
      ref: /^SPM-\d{6}-[A-Z0-9]{4}$/.test(x.ref) ? x.ref : "", at: num(x.at, 9e12), service, size: one(x.size, SIZES[service], Object.keys(SIZES[service])[0]), items,
      from: str(x.from, 6), to: str(x.to, 6), addrFrom: str(x.addrFrom, 200), addrTo: str(x.addrTo, 200),
      floorFrom: num(x.floorFrom, 60), floorTo: num(x.floorTo, 60), liftFrom: !!x.liftFrom, liftTo: !!x.liftTo,
      truck: str(x.truck, 12), mode: x.mode === "shared" ? "shared" : "dedicated", pack: one(x.pack, PACKS, "standard"), loaders: !!x.loaders,
      cover: one(x.cover, COVERS, "none"), value: num(x.value), date: /^\d{4}-\d\d-\d\d$/.test(x.date) ? x.date : "", slot: one(x.slot, SLOTS, "am"),
      name: str(x.name, 80), phone: /^[6-9]\d{9}$/.test(x.phone) ? x.phone : "", notes: str(x.notes, 400),
      stage: Math.floor(num(x.stage, STAGES.length - 1)), cancelled: !!x.cancelled, quote: num(x.quote), paid: num(x.paid),
      truckNo: str(x.truckNo, 16), seal: str(x.seal, 24), manager: str(x.manager, 60), managerPhone: /^[6-9]\d{9}$/.test(x.managerPhone) ? x.managerPhone : "", desk: str(x.desk, 1000),
      log: (Array.isArray(x.log) ? x.log : []).slice(-30).map(l => ({ s: Math.floor(num(l?.s, STAGES.length - 1)), t: num(l?.t, 9e12), n: str(l?.n, 200) }))
    };
  }
  const bookings = () => { const a = read("spm.bookings", []); return Array.isArray(a) ? a.map(clean).filter(b => b.ref) : []; };
  const saveBooking = b => { const all = bookings().filter(x => x.ref !== b.ref); return write("spm.bookings", [clean(b), ...all].sort((a, c) => c.at - a.at)); };
  const removeBooking = ref => write("spm.bookings", bookings().filter(b => b.ref !== ref));
  function newRef() {
    const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", r = crypto.getRandomValues(new Uint8Array(4));
    return `SPM-${iso(new Date()).slice(2).replace(/-/g, "")}-${[...r].map(n => A[n % A.length]).join("")}`;
  }
  const pack = o => { let s = ""; new TextEncoder().encode(JSON.stringify(o)).forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const unpack = s => { try { return clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))))); } catch { return null; } };
  const slim = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v && !(typeof v === "object" && !Object.keys(v).length)));
  const base = () => /^https?:/.test(location.protocol) ? new URL(".", location.href).href : D.company.site;
  const goodsLine = b => b.service === "vehicle" ? SIZES.vehicle[b.size][0] : `${SIZES[b.service][b.size][0]}, about ${cftOf(b.items)} CFT`;

  // ---------- truck drawing, true to length: 1 ft = 10 units
  function truckSVG(t, max = 24) {
    const L = t.ft * 10, H = Math.min(t.h, 8) * 10, W = max * 10 + 64, y = 104 - H;
    const body = t.body === "open"
      ? `<rect x="2" y="${y + 14}" width="${L}" height="${H - 14}"/><path d="M2 ${y + 14 + (H - 14) / 2}h${L}${Array.from({ length: Math.floor(L / 14) }, (_, i) => `M${16 + i * 14} ${y + 14}v${H - 14}`).join("")}"/>`
      : `<rect x="2" y="${y}" width="${L}" height="${H}"/>${Array.from({ length: Math.floor(L / 10) - 1 }, (_, i) => `<path d="M${12 + i * 10} ${y + 5}v${H - 10}" opacity=".35"/>`).join("")}`;
    const c = L + 6;
    return `<svg class="truck" viewBox="0 0 ${W} 122" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">${body}<path d="M${c} 104V62h22l14 20h10v22zM${c + 7} 68v14h22l-9 -14z"/><path d="M2 104h${L + 50}"/><circle cx="${Math.max(20, L * .22)}" cy="108" r="10" class="wh"/>${t.ft > 18 ? `<circle cx="${L * .22 + 24}" cy="108" r="10" class="wh"/>` : ""}<circle cx="${c + 24}" cy="108" r="10" class="wh"/></svg>`;
  }

  // ---------- fill phone links etc. on any page
  function bind() {
    const C = D.company;
    $$("[data-tel]").forEach(a => { const p = C[a.dataset.tel]; a.href = "tel:+91" + p; if (!a.textContent.trim()) a.textContent = tel(p); });
    $$("[data-wa]").forEach(a => { a.href = wa(C.whatsapp, a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });
    $$("[data-co]").forEach(e => { const v = C[e.dataset.co]; if (v) e.textContent = v; else (e.closest("[data-opt]") || e).hidden = true; });
  }
  let tt; function toast(m) { let t = $("#toast"); if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.append(t); } t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 3200); }
  async function copy(text) { try { await navigator.clipboard.writeText(text); toast("Copied"); } catch { toast("Copy blocked by the browser. Select the text instead."); } }

  return { D, $, $$, h, inr, iso, day, when, tel, wa, pin, distance, HUBS, Z3, ITEMS, SIZES, SERVICES, PACKS, COVERS, SLOTS, STAGES, cftOf, isPeak, estimate, clean, bookings, saveBooking, removeBooking, newRef, pack, unpack, slim, base, goodsLine, truckSVG, bind, toast, copy, read, write };
})();
