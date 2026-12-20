# Sahani Packers and Movers: Admin Panel Plan

The admin panel is where the Sahani team runs the business and changes everything on the customer site without a developer: prices, cities, offers, page text, bookings, trucks and crew.

This plan covers two phases:

- **Showcase (now):** frontend only, built into this Next.js project at `/admin/`. It uses sample data saved in the browser, so every screen and flow can be shown working.
- **Production (after sign-off):** the same screens, connected to a database, real logins, payments and SMS/WhatsApp. Nothing in the screen design changes between the two.

---

## 1. Who uses it

| Role | Can do |
|---|---|
| **Owner** | Everything, including rates, offers, users and publishing changes to the live site |
| **City manager** | Bookings, leads, trucks and crew for their own cities. Can draft price and offer changes for those cities; the owner approves them. |
| **Dispatcher** | Assign trucks and crew, move booking stages, call and message customers |
| **Content editor** | Page text, FAQs, photos, city page content. No prices. |

Every change records who made it and when (see section 9).

---

## 2. Navigation

```
Dashboard
Bookings        → list · detail · dispatch board
Leads           → quote form · callbacks · WhatsApp
Pricing         → base rates · city rates · route rates · items · add-ons · taxes
Offers          → all offers · create · performance
Cities          → list · city editor (page, prices, offers, areas, SEO)
Fleet & crew    → trucks · crew · calendar
Content         → home page · services · FAQs · photos · contact details
SEO             → page titles · redirects · sitemap status
Reports
Settings        → users and roles · company details · notifications · change log
```

---

## 3. Pricing: how prices are set and changed

### 3.1 How the customer price is worked out today

The customer site uses one price formula (in `lib/pricing.ts`):

1. **Load size:** the CFT of every item is added up.
2. **Truck:** the smallest truck that fits the load at 90% fill. If none fits, extra trips are added.
3. **Transport charge:**
   - Local (60 km or less): truck base charge + km × local rate per km
   - Intercity: the higher of the base charge or km × long-distance rate per km
4. **Crew:** ₹6 per CFT.
5. **Stairs:** ₹0.9 per CFT per floor when there is no lift.
6. **Add-ons:** packing ₹10/CFT, dismantle and assemble ₹1,500 flat, unpacking ₹4/CFT.
7. **GST:** 18% on the total.

Every number in that list becomes an editable setting in the admin.

### 3.2 Three layers of price, most specific wins

| Layer | Example | Used when |
|---|---|---|
| **Base (all India)** | Tata 407: base ₹1,800, local ₹34/km, long ₹19/km | No city or route rule exists |
| **City** | Mumbai: +15% on all local charges; crew ₹8/CFT | The pickup city has its own rates |
| **Route** | Kolkata → Bengaluru, Eicher 17 ft: fixed ₹48,000 | A fixed price is set for that exact pair of cities |

A route rule beats a city rule, and a city rule beats the base. The admin always shows which layer a price came from, so nobody is surprised.

### 3.3 Pricing screens

**Base rates**
- Truck table: name, length, CFT capacity, base charge, local ₹/km, long ₹/km, active on/off. Trucks can be added and removed.
- Crew ₹/CFT, stairs ₹/CFT/floor, fill percentage (90%), local distance limit (60 km).
- Add-ons: name, note, price type (per CFT or flat), price, on/off. New add-ons can be added (for example "Wall-mounted TV removal ₹500").
- GST rate and whether prices are shown with or without GST.

**Item list**
- Every item with its icon, CFT and category. Items can be added, renamed or hidden, and categories reordered.
- Home presets (1 RK to 4 BHK, office sizes): which items, and how many, each preset loads.

**City rates** (one row per city)
- Choose how to adjust: a percentage up or down on everything, or separate overrides for truck rates, crew, stairs and add-ons.
- A minimum booking value per city (for example ₹2,000 in Delhi NCR).
- Peak date rules per city: month-end, festival dates and weekends, with a percentage extra. The booking calendar already flags busy days, and these rules decide which days.
- Trucks not available in this city, so they are never suggested there.

**Route rates**
- Pick From city, To city and truck, then set a fixed price or a ₹/km rate, with an option to apply it to the return direction too.
- Bulk upload from a spreadsheet (CSV) for many routes at once, with a preview of what changes before saving.

### 3.4 Changing a price, step by step

1. Open **Pricing → City rates → Pune**.
2. Change crew from ₹6 to ₹7 per CFT. The change is saved as a **draft**; the live site is untouched.
3. The **price check** panel beside it shows the before and after price instantly for sample moves: 1 BHK local, 2 BHK local, 2 BHK Pune → Bengaluru, 3 BHK Pune → Delhi.
4. Optionally **preview the Pune city page** as customers would see it, with the new "from" prices.
5. Press **Publish**. A city manager's change goes to the owner for approval instead.
6. Optionally schedule it: "Go live on 1 January 2027 at 00:00".
7. The change log records old value, new value, who and when. One click restores the old value.

Bookings already made keep the price they were booked at. Only new quotes use the new rates.

---

## 4. Offers: city-wise, route-wise, time-bound

### 4.1 What an offer can be

| Field | Options |
|---|---|
| **Name** | Internal name, for example "Pune New Year 2027" |
| **Customer text** | The short line customers see, for example "₹1,000 off 2 BHK moves in Pune" |
| **Discount** | Percentage (with an optional maximum ₹), flat ₹ off, a free add-on (for example free unpacking), or a fixed offer price |
| **Applies to** | All India, chosen cities, chosen states, chosen routes (From → To), local only or intercity only |
| **Services** | House, office, vehicle, mini truck: any combination |
| **Home sizes** | For example only 2 BHK and above |
| **Minimum order** | For example only on bookings over ₹15,000 |
| **Dates** | Booking window (when the customer books) and/or move window (when the move happens), for example weekdays only |
| **Code** | Automatic (applies by itself) or a code the customer types, for example `PUNE1000` |
| **Limits** | Total uses, uses per phone number, and a budget cap in ₹ |
| **Stacking** | Can or cannot combine with other offers. By default only the best single offer applies. |
| **Where it shows** | City page banner, home page strip, booking price screen, quote result: each on or off |
| **Status** | Draft → Scheduled → Live → Paused → Ended |

### 4.2 Where customers see it

- **City page:** an offer ribbon under the hero, and the "from" prices shown with the discount applied, the old price struck through.
- **Booking flow, Price step:** an offer line in the breakdown ("Pune New Year: −₹1,000") and a "Have a code?" field.
- **Quote result** at the bottom of the page: the range shown after the discount.
- **Home page:** an optional strip for an all-India or festival offer.

Offer text is always concrete and true: a real end date, the real amount and the conditions. No fake countdown timers or "only 2 slots left" messages.

### 4.3 Creating an offer, step by step

1. **Offers → New offer.**
2. Choose a starting template: "City launch", "Festival", "Route promotion", "Weekday saver" or blank.
3. Fill in the discount, then where it applies (a city multi-select with a map that highlights the chosen cities), then dates and limits.
4. The **live preview** shows the offer ribbon on the city page and the price breakdown on a sample booking, on both phone and desktop.
5. **Conflict check:** the screen warns if another live offer covers the same city and dates, and shows which one customers would get.
6. **Publish now** or **Schedule**. It ends automatically on its end date.

### 4.4 Offer performance

For each offer: times shown, times applied, bookings, total discount given, revenue from those bookings, and the budget left. Any offer can be paused instantly.

---

## 5. Cities

### 5.1 City list

All 67 cities (more can be added), with: state, status (Live / Hidden / Coming soon), number of bookings this month, active offers, whether rates are customised, and a page quality score (see 5.3).

Adding a city: name, state, map pin (picked on the map; latitude and longitude are filled in automatically), highways and areas. A page is created for it from the city page template.

### 5.2 City editor (one screen per city, in tabs)

| Tab | What can be changed |
|---|---|
| **Page** | Hero line, intro paragraph, photos, and turning sections on or off (prices, routes, areas, how it works, FAQ, quote form) |
| **Prices** | That city's rate overrides (section 3.3) and the "from" prices shown on its page |
| **Offers** | Offers live in the city, and a shortcut to create one for it |
| **Areas** | Localities served (used in page text and search), nearby cities to link |
| **Routes** | Popular routes shown on the page: add, remove, reorder, and set the price shown |
| **FAQ** | City FAQs. The four standard ones can be edited, and more can be added. |
| **Office** | Local office address, phone, opening hours and map pin, if Sahani has an office there |
| **SEO** | Page title, description, share image, URL. Shows how it will look in a Google result. |

### 5.3 Page quality checks for SEO

Each city page gets a simple checklist so no page goes live thin or duplicated:

- At least 5 areas listed
- Its own intro text, not identical to another city's
- At least 3 popular routes
- At least 4 FAQs
- Title of 60 characters or fewer, and a description of 155 or fewer
- A photo, if one is available

A page missing these can be kept **Hidden** until it is ready, so Google never sees a weak page.

---

## 6. Content (everything on the site that is not a price)

- **Home page:** hero headline and subline, service chips, the four selling points, section titles, "how it works" step names.
- **Services:** name, short description, picture, "from" price label, on/off.
- **FAQs:** the home page FAQs and the city FAQ templates.
- **Photos:** upload, crop and set alt text (needed for Google). Each photo can be used on any page.
- **Contact details:** phone numbers, WhatsApp number, email and addresses. Changed once here, they update in the header, footer, mobile bar, every city page and the company details Google reads.
- **Footer links and the scrolling city strip.**

Every content change follows the same **Draft → Preview → Publish** steps as prices.

---

## 7. Bookings and day-to-day work

### 7.1 Booking lifecycle

```
New request → Video survey → Confirmed → Truck assigned → Packing →
On the road → Delivered → Closed
                 ↘ Cancelled (with reason)   ↘ Rescheduled
```

### 7.2 Screens

- **Dashboard:** today's moves, new requests waiting, trucks out right now on a live map, money collected today and this month, a 7-day booking chart, and alerts (unassigned moves for tomorrow, offers ending soon, low ratings).
- **Bookings list:** filters by stage, city, date, service and offer used. Search by name, phone or booking number. Export to spreadsheet.
- **Booking detail:**
  - customer, route map, item list, photos from the survey
  - price breakdown, including the offer applied and its source layer
  - edit items after the video survey, which re-prices the booking; the customer gets the new price to approve
  - assign truck and crew, set the arrival slot
  - move the stage forward (the customer gets a WhatsApp/SMS update in production)
  - payments: advance, balance, method, receipt
  - printable lorry receipt (LR) and invoice with GST
  - notes and full history
- **Dispatch board:** cards in stage columns that can be dragged across; a day view by truck.

### 7.3 Leads

Quote form entries, callback requests and WhatsApp enquiries in one list, with status (New, Called, Quoted, Won, Lost) and a **Convert to booking** button that carries the details across.

---

## 8. Fleet and crew

- **Trucks:** number plate, type, home city, status (Free / On a job / Under repair), documents with expiry dates (insurance, permit, fitness) and reminders.
- **Crew:** name, phone, role (driver, packer, supervisor), home city, availability.
- **Calendar:** a week view per city showing which truck and crew are on which job, with clashes flagged in red.

---

## 9. Reports and safety

- **Reports:** bookings and revenue by city, route, service and month; offer performance; average booking value; cancellation reasons; lead conversion rate.
- **Change log:** every price, offer, content and booking change, with old value, new value, user and time. Any price, offer or content change can be undone.
- **Approvals:** price and offer changes made by city managers wait for the owner.
- **Scheduled changes:** a list of everything set to go live or end in future.

---

## 10. How a published change reaches the live site

**Showcase:** changes are saved in the browser, and the customer pages in the same browser read them straight away. This is enough to show the full loop live in a pitch: change Pune's price in the admin, open the Pune page, and the new price is there.

**Production:**
- Prices, offers, cities and content live in the database.
- The booking flow and quote form read live prices, so price and offer changes are instant.
- City pages stay pre-built for speed and SEO. Publishing a change rebuilds only the affected pages within about a minute, so Google always sees complete pages with the current prices.
- The sitemap updates automatically when a city is added, hidden or shown.

---

## 11. Showcase build: what gets built now

1. `/admin/` with login (phone + 4-digit code), hidden from Google (`noindex`, blocked in robots.txt).
2. About 20 sample bookings, 30 leads, 12 trucks and 25 crew across several cities.
3. All screens in sections 2 to 9, working on sample data.
4. **Shared price settings:** `lib/pricing.ts` reads from saved admin settings when present, so price, city-rate and offer changes show up immediately on the city pages, booking flow and quote form in the same browser.
5. A booking made on `/book/` appears in the admin bookings list.
6. A **Reset sample data** button, so every pitch starts clean.

**Pitch script (about 3 minutes):**
1. Book a 2 BHK Pune → Bengaluru move on a phone.
2. It appears on the admin dashboard; assign a truck and move it to "Confirmed".
3. Create the "Pune New Year" offer, preview it and publish it.
4. Reload the Pune city page: the offer ribbon and the discounted prices are there.
5. Raise Mumbai crew rates by ₹1, look at the price check, publish, and show the Mumbai page updated.

---

## 12. Production phase (after sign-off)

| Piece | Choice (to confirm with the client) |
|---|---|
| Database and logins | Postgres with role-based access |
| Hosting | Vercel or similar (the current Hostinger static hosting cannot run the admin) |
| Customer updates | WhatsApp Business API and SMS for stage changes and OTP |
| Payments | Razorpay for UPI and card advances |
| Maps | A paid map and routing provider in place of the free demo servers |
| Invoices | GST invoice numbering and PDF |
| Backups | Daily database backups |

### Open questions for Sahani

1. Real base rates, crew rates and add-on prices per city.
2. Which cities have their own office, and the address of each.
3. Who will use the admin, and in which role.
4. GST number, and whether prices are shown with GST included.
5. Which offers they run today (festival, city launch, referral).
6. Do they want customers to pay an advance online, or pay after delivery only?
