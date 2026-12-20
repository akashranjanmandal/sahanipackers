/** Sample rates for the showcase. Replace with Sahani's real rates before launch. */

export type ItemKey = keyof typeof ITEMS;
export const ITEMS = {
  bed: { name: "Double bed", cft: 70, cat: "Furniture" },
  sbed: { name: "Single bed", cft: 40, cat: "Furniture" },
  ward: { name: "Wardrobe", cft: 45, cat: "Furniture" },
  sofa: { name: "Sofa, 3 seat", cft: 45, cat: "Furniture" },
  dining: { name: "Dining set", cft: 35, cat: "Furniture" },
  table: { name: "Study table", cft: 20, cat: "Furniture" },
  fridge: { name: "Refrigerator", cft: 30, cat: "Appliances" },
  wm: { name: "Washing machine", cft: 18, cat: "Appliances" },
  ac: { name: "Split AC", cft: 15, cat: "Appliances" },
  tv: { name: "Television", cft: 10, cat: "Electronics" },
  pc: { name: "Computer", cft: 8, cat: "Electronics" },
  carton: { name: "Carton box", cft: 3, cat: "Boxes" },
  bag: { name: "Suitcase or bag", cft: 4, cat: "Boxes" },
  desk: { name: "Workstation", cft: 25, cat: "Office" },
  chair: { name: "Office chair", cft: 12, cat: "Office" },
  rack: { name: "Server rack", cft: 40, cat: "Office" },
  bike: { name: "Bike or scooter", cft: 45, cat: "Vehicles" },
  car: { name: "Car", cft: 300, cat: "Vehicles" },
  cycle: { name: "Bicycle", cft: 15, cat: "Vehicles" },
} as const;
export const CATS = ["Furniture", "Appliances", "Electronics", "Office", "Boxes", "Vehicles"] as const;

export type Items = Partial<Record<ItemKey, number>>;
export const HOMES: Record<string, { label: string; items: Items }> = {
  few: { label: "Few items", items: { table: 1, carton: 8, bag: 2 } },
  rk1: { label: "1 RK", items: { sbed: 1, fridge: 1, table: 1, carton: 12, bag: 2 } },
  bhk1: { label: "1 BHK", items: { bed: 1, ward: 1, sofa: 1, fridge: 1, wm: 1, tv: 1, carton: 15 } },
  bhk2: { label: "2 BHK", items: { bed: 2, ward: 2, sofa: 1, dining: 1, fridge: 1, wm: 1, tv: 1, ac: 1, table: 1, carton: 28 } },
  bhk3: { label: "3 BHK", items: { bed: 3, ward: 3, sofa: 1, dining: 1, fridge: 1, wm: 1, tv: 2, ac: 3, table: 2, carton: 45 } },
  bhk4: { label: "4 BHK", items: { bed: 4, ward: 4, sofa: 2, dining: 1, fridge: 2, wm: 1, tv: 3, ac: 4, table: 3, carton: 65 } },
  off10: { label: "10 seats", items: { desk: 10, chair: 12, pc: 10, carton: 20 } },
  off25: { label: "25 seats", items: { desk: 25, chair: 30, pc: 25, rack: 1, carton: 50 } },
  bike: { label: "Bike or scooter", items: { bike: 1 } },
  car: { label: "Car", items: { car: 1 } },
  mini: { label: "Small load", items: { table: 1, fridge: 1, carton: 10 } },
};

export const SERVICES = {
  home: { label: "House shifting", sizes: ["few", "rk1", "bhk1", "bhk2", "bhk3", "bhk4"], def: "bhk2" },
  office: { label: "Office move", sizes: ["off10", "off25"], def: "off10" },
  vehicle: { label: "Car and bike", sizes: ["bike", "car"], def: "bike" },
  truck: { label: "Mini truck", sizes: ["few", "mini"], def: "mini" },
} as const;
export type ServiceKey = keyof typeof SERVICES;

export const TRUCKS = [
  { id: "ace", name: "Tata Ace", ft: 7, cft: 160, base: 900, local: 24, long: 14 },
  { id: "pickup", name: "Bolero Pickup", ft: 8, cft: 220, base: 1200, local: 28, long: 16 },
  { id: "t407", name: "Tata 407", ft: 10, cft: 330, base: 1800, local: 34, long: 19 },
  { id: "e14", name: "Eicher 14 ft", ft: 14, cft: 504, base: 2800, local: 40, long: 22 },
  { id: "e17", name: "Eicher 17 ft", ft: 17, cft: 714, base: 3600, local: 46, long: 25 },
  { id: "c20", name: "20 ft container", ft: 20, cft: 1280, base: 5000, local: 58, long: 31 },
];

export const EXTRAS = {
  packing: { name: "Multi-layer packing", note: "Bubble, foam and 5-ply cartons", perCft: 10 },
  assembly: { name: "Dismantle and assemble", note: "Beds, wardrobes, tables", flat: 1500 },
  unpack: { name: "Unpacking at new home", note: "We unbox and place items", perCft: 4 },
} as const;
export type ExtraKey = keyof typeof EXTRAS;

export const cftOf = (items: Items) => Object.entries(items).reduce((s, [k, n]) => s + (ITEMS[k as ItemKey]?.cft || 0) * (n || 0), 0);
export const countOf = (items: Items) => Object.values(items).reduce((s, n) => s + (n || 0), 0);

export function quote(km: number, items: Items, extras: Partial<Record<ExtraKey, boolean>>, floors = 0) {
  const cft = Math.max(cftOf(items), 40);
  const truck = TRUCKS.find((t) => t.cft * 0.9 >= cft) || TRUCKS[TRUCKS.length - 1];
  const trips = Math.max(1, Math.ceil(cft / (truck.cft * 0.9)));
  const local = km <= 60;
  const lines: { label: string; amt: number }[] = [];
  lines.push({ label: `${trips > 1 ? trips + " × " : ""}${truck.name}, ${km.toLocaleString("en-IN")} km`, amt: (local ? truck.base + km * truck.local : Math.max(truck.base, km * truck.long)) * trips });
  lines.push({ label: "Loading and unloading crew", amt: cft * 6 });
  if (floors) lines.push({ label: `Stairs, ${floors} floor${floors > 1 ? "s" : ""}`, amt: cft * floors * 0.9 });
  (Object.keys(EXTRAS) as ExtraKey[]).forEach((k) => {
    if (!extras[k]) return;
    const e = EXTRAS[k];
    lines.push({ label: e.name, amt: "flat" in e ? e.flat : e.perCft * cft });
  });
  const sub = lines.reduce((s, l) => s + l.amt, 0);
  lines.push({ label: "GST 18%", amt: sub * 0.18 });
  const total = Math.round(lines.reduce((s, l) => s + l.amt, 0) / 10) * 10;
  const d = Math.ceil(km / 400);
  const eta = local ? "Same day" : d <= 1 ? "1 to 2 days" : `${d} to ${d + 1} days`;
  return { cft, truck, trips, lines: lines.map((l) => ({ ...l, amt: Math.round(l.amt) })), total, eta, local };
}

/** "Starting at" price for a home size moved within a city (about 15 km). */
export const startingAt = (home: string) => quote(15, HOMES[home].items, {}).total;
