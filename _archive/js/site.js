/* Home page interactions */
(() => {
  const S = SPM, { $, $$, h, inr, D } = S;
  S.bind();
  if (D.company.claimFree) $("#claimfree").hidden = false;
  $$("[data-opt]").forEach(e => { const c = e.matches("[data-co]") ? e : $("[data-co]", e); if (c && D.company[c.dataset.co]) e.hidden = false; });
  const today = S.iso(new Date()), radio = (name, obj, sel) => Object.entries(obj).map(([k, v]) => `<label><input type="radio" name="${name}" value="${k}"${k === sel ? " checked" : ""}><span>${h(Array.isArray(v) ? v[0] : v)}</span></label>`).join("");

  // ---------- estimator
  const f = $("#q"); let step = 0;
  $("#qslot").innerHTML = radio("slot", S.SLOTS, "am");
  f.date.min = today; f.date.value = S.iso(Date.now() + 7 * 864e5);
  $("#routes").innerHTML = [["Kolkata to Bengaluru", "700091", "560066"], ["Bhubaneswar to Hyderabad", "751024", "500032"], ["Delhi to Mumbai", "110016", "400076"], ["Within Pune", "411045", "411014"]].map(r => `<button type="button" data-a="${r[1]}" data-b="${r[2]}">${r[0]}</button>`).join("");
  const sizes = () => { const s = f.service.value, d = { home: "bhk2", office: "s10", vehicle: "car" }[s]; $("#qsize").innerHTML = radio("size", S.SIZES[s], d); goods(); };
  const goods = () => { const s = f.service.value, i = S.SIZES[s][f.size.value][1]; $("#qcft").textContent = s === "vehicle" ? "Moves on a carrier, wheels clamped. Never driven to the destination." : `About ${S.cftOf(i)} CFT, counting ${Object.values(i).reduce((a, b) => a + b, 0)} pieces. You can edit the list while booking.`; };
  const pinHint = (inp, el, need) => {
    const v = inp.value, p = S.pin(v); el.className = "hint";
    if (p && p.army) { el.className = "hint err"; el.textContent = "Army Post Office PIN. Use the nearest civil PIN code."; return false; }
    if (p) { el.className = "hint ok"; el.textContent = p.city + (p.mode === "direct" ? ", direct route" : p.mode === "hub" ? `, via ${p.hub} hub` : ", call us to confirm"); return true; }
    el.textContent = ""; if (v.length === 6 || need) { el.className = "hint err"; el.textContent = v.length === 6 ? "This PIN code is not in the postal list. Check the digits." : "Enter all six digits."; } return false;
  };
  const go = n => {
    if (n > 0) { const a = pinHint(f.from, $("#hf"), true), b = pinHint(f.to, $("#ht"), true); if (!a || !b) { n = 0; show(0); (a ? f.to : f.from).focus(); return; } }
    show(n); $(`[data-pane="${n}"] :is(input,button)`).focus({ preventScroll: true });
  };
  const show = n => { step = n; $$("[data-pane]", f).forEach((p, i) => p.hidden = i !== n); $$("#qsteps button").forEach((b, i) => { b.classList.toggle("done", i < n); i === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"); }); };
  const dateHint = () => $("#hd").textContent = S.isPeak(f.date.value) ? `Month-end date. Moving between the 4th and the 26th saves about ${D.rates.peakPct}% on truck and crew.` : "";
  show(0); sizes();
  $("#qsteps").onclick = e => e.target.dataset.go && go(+e.target.dataset.go);
  $("#routes").onclick = e => { const b = e.target.closest("button"); if (!b) return; f.from.value = b.dataset.a; f.to.value = b.dataset.b; pinHint(f.from, $("#hf")); pinHint(f.to, $("#ht")); };
  f.addEventListener("input", e => {
    const n = e.target.name;
    if (n === "from" || n === "to") { e.target.value = e.target.value.replace(/\D/g, ""); pinHint(e.target, $(n === "from" ? "#hf" : "#ht")); }
    if (n === "service") sizes(); if (n === "size") goods(); if (n === "date") dateHint();
  });
  f.onclick = e => { if (e.target.closest("[data-next]")) go(step + 1); };
  const val = () => ({ service: f.service.value, size: f.size.value, items: S.SIZES[f.service.value][f.size.value][1], from: f.from.value, to: f.to.value, date: f.date.value, slot: f.slot.value, pack: "standard", liftFrom: true, liftTo: true });
  const dr = $("#drawer"); let mode = "dedicated";
  f.onsubmit = e => {
    e.preventDefault();
    if (step < 2) return go(step + 1);
    if (!f.date.value || f.date.value < today) { $("#hd").className = "hint err"; $("#hd").textContent = "Choose today or a later date."; return f.date.focus(); }
    mode = "dedicated"; drawer(); dr.showModal();
  };
  function drawer() {
    const b = { ...val(), mode }, e = S.estimate(b); if (!e) return;
    const alt = !e.local && b.service !== "vehicle" && e.km > 250;
    const q = new URLSearchParams({ service: b.service, size: b.size, from: b.from, to: b.to, date: b.date, slot: b.slot, mode });
    $("#dbody").innerHTML = `<p><b>${h(S.pin(b.from).city)} to ${h(S.pin(b.to).city)}</b><br><span class="soft">${h(S.goodsLine(b))}. ${S.day(b.date)}.</span></p>
      ${alt ? `<div class="seg" style="margin:1rem 0 .25rem">${radio("dm", { dedicated: "Whole truck", shared: "Shared space" }, mode)}</div>` : ""}
      <table class="lines"><tbody>${e.lines.map(l => `<tr><td>${h(l.label)}<small>${h(l.note)}</small></td><td>${inr(l.amt)}</td></tr>`).join("")}</tbody></table>
      <div class="sum"><span>Expected range</span><b>${inr(e.low)} to ${inr(e.high)}</b></div>
      <div class="sum" style="padding-top:.5rem"><span>On the road</span><span class="mono">${e.days}</span></div>
      <p class="small soft" style="margin:1rem 0">Assumes a working lift at both ends and no transit cover. Add stairs, cover and your exact item list in the next step.</p>
      <div style="display:grid;gap:.6rem"><a class="btn" href="book.html?${h(q)}">Book with this estimate</a><a class="btn line" target="_blank" rel="noopener" href="${h(S.wa(D.company.whatsapp, `Hello Sahani Packers and Movers,\nI checked an estimate on your website.\nRoute: ${b.from} to ${b.to}\nGoods: ${S.goodsLine(b)}\nDate: ${S.day(b.date)}\nShown: ${inr(e.low)} to ${inr(e.high)}\nPlease call me.`))}">Discuss on WhatsApp</a></div>`;
  }
  $("#dbody").addEventListener("input", e => { if (e.target.name === "dm") { mode = e.target.value; drawer(); $(`[name=dm][value=${mode}]`).focus(); } });
  $("#dx").onclick = () => dr.close(); dr.onclick = e => { if (e.target === dr) dr.close(); };

  // ---------- route sheets
  const CAT = { all: "All", home: "Home shifting", office: "Corporate and IT", vehicle: "Car and bike", storage: "Warehousing" };
  const done = D.moves.some(m => m.done);
  $("#sheetnote").textContent = done ? "Sheets marked Completed are moves we have delivered; the rest are worked examples." : "They are worked examples, not customer reviews.";
  function grid(c) {
    $("#filters").innerHTML = Object.entries(CAT).map(([k, v]) => `<button type="button" data-c="${k}" aria-pressed="${k === c}">${v}</button>`).join("");
    $("#grid").innerHTML = D.moves.filter(m => m.from && m.to).filter(m => c === "all" || m.cat === c).map(m => {
      const k = S.distance(m.pf, m.pt) || 0;
      return `<article class="sheet"><h3><span>${h(m.from)}</span><span>${h(m.to)}</span></h3>
        <div class="road"><i style="--len:${Math.max(8, Math.min(62, k / 32))}%"></i><span class="mono">${k.toLocaleString("en-IN")} km</span>${String(m.via || "").split(",").map(v => `<span class="nh">${h(v.trim())}</span>`).join("")}</div>
        <p>${h(m.note)}</p>
        <dl class="spec"><div><dt>Load</dt><dd>${h(m.load)}${+m.cft ? `, <span class="mono">${h(m.cft)} CFT</span>` : ""}</dd></div><div><dt>Truck</dt><dd>${h(m.truck)}</dd></div><div><dt>Transit</dt><dd>${h(m.days)}</dd></div><div><dt>Packing layers</dt><dd>${h(m.layers)}</dd></div><div style="grid-column:1/3"><dt>Delivery check</dt><dd>${h(m.check)}${m.done ? ` <span class="tag in">Completed${m.nil ? ", no damage noted on receipt" : ""}</span>` : ""}</dd></div></dl></article>`;
    }).join("");
  }
  grid("all"); $("#filters").onclick = e => { const c = e.target.dataset.c; if (c) { grid(c); $(`[data-c=${c}]`).focus({ preventScroll: true }); } };

  // ---------- packing anatomy
  const P = {
    "Crockery and glass": [["Newsprint sleeve", "Each piece wrapped singly, stems first.", 1], ["Bubble wrap", "10 mm bubble, two turns, taped on itself and never on the glaze.", 1], ["Foam sheet between pieces", "Plates stand on edge, not flat.", 1], ["5-ply corrugated carton", "Kept under 18 kg so one person can lift it level.", 1], ["Corner guards and cross tape", "Corrugated L-guards on all vertical edges.", 1], ["Waterproof lamination", "Stretch film over the closed carton. Advised from June to September.", 0]],
    "TV and monitors": [["Screen film", "Anti-static film. No tape touches the panel.", 1], ["Foam sheet, 8 mm", "Cut to the screen, folded over the bezel.", 1], ["Corner guards", "Moulded foam on four corners.", 1], ["Corrugated shell", "Double wall, arrows showing the upright side.", 1], ["Wooden crate", "For 55 inch and larger, or shared loads.", 0]],
    "Sofa and mattress": [["Dust cover", "Fresh poly cover for each piece.", 1], ["Foam on arms and legs", "Legs removed and bagged with their screws.", 1], ["Corrugated wrap", "On edges that meet the truck wall.", 1], ["Stretch film", "Three turns, sealed at the base.", 1], ["Waterproof lamination", "Second laminate layer for monsoon routes.", 0]],
    "Fridge and washer": [["Drum or shelf lock", "Transit bolts fitted, shelves taped in place.", 1], ["Bubble wrap", "Full height, double on the door handle.", 1], ["Corrugated sheet and corners", "Front and sides, strapped twice.", 1], ["Upright strap in truck", "Never laid flat. Rest four hours before switching on.", 1], ["Electrician at delivery", "Plug, level and test run.", 0]],
    "Truck door": [["Plywood partition", "Separates your load when space is shared.", 1], ["Ratchet straps", "Every eight feet of load, at two heights.", 1], ["Rain tarpaulin", "Second skin over open-body trucks.", 1], ["Numbered tamper-evident seal", "Number noted on the lorry receipt and photographed.", 1], ["GPS seal", "Reports position and door opening. Available on whole-truck bookings.", 0]]
  };
  let item = Object.keys(P)[0], lay = 0;
  function anat(full) {
    const L = P[item], n = L.length, gap = 62;
    if (full) {
      $("#atabs").innerHTML = Object.keys(P).map((k, i) => `<button role="tab" type="button" id="at${i}" aria-controls="apanel" aria-selected="${k === item}" tabindex="${k === item ? 0 : -1}">${k}</button>`).join("");
      $("#afig").innerHTML = `<svg viewBox="0 0 460 ${n * gap + 190}" role="img" aria-label="${h(item)}: ${n} layers, outermost on top">${L.map((_, i) => { const y = (n - 1 - i) * gap + 20; return `<g data-l="${i}"><path class="sd" d="M30 ${y + 75}v12l180 75 180-75v-12l-180 75z"/><path class="pl" d="M210 ${y}l180 75-180 75-180-75z"/><text x="412" y="${y + 80}">${i + 1}</text></g>`; }).join("")}</svg>`;
      $("#alayers").innerHTML = L.map((l, i) => `<li><button type="button" data-l="${i}"><span class="mono">${i + 1}</span><b>${l[0]}</b><span class="tag ${l[2] ? "in" : "add"}">${l[2] ? "Included" : "Add-on"}</span><p>${l[1]}</p></button></li>`).join("");
    }
    $$("#afig g").forEach(g => { const i = +g.dataset.l; g.classList.toggle("on", i === lay); g.style.transform = i > lay ? "translateY(-16px)" : ""; });
    $$("#alayers button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.l === lay));
    $("#apanel").setAttribute("aria-labelledby", "at" + Object.keys(P).indexOf(item));
  }
  anat(true);
  $("#atabs").onclick = e => { if (e.target.role === "tab" || e.target.getAttribute("role") === "tab") { item = e.target.textContent; lay = 0; anat(true); $("#atabs [aria-selected=true]").focus({ preventScroll: true }); } };
  $("#atabs").onkeydown = e => { const k = Object.keys(P), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); item = k[(k.indexOf(item) + d + k.length) % k.length]; lay = 0; anat(true); $("#atabs [aria-selected=true]").focus(); };
  $("#apanel").addEventListener("click", e => { const g = e.target.closest("[data-l]"); if (g) { lay = +g.dataset.l; anat(); } });

  // ---------- corridor schematic
  const X = lon => (lon - 70.5) * 38, Y = lat => (32 - lat) * 34;
  const C = { Srinagar: [74.8, 31.6, 1], "Delhi NCR": [77.21, 28.61, 1, 1], Jaipur: [75.79, 26.91, 0], Udaipur: [73.71, 24.58, 0], Ahmedabad: [72.57, 23.02, 1], Surat: [72.83, 21.17, 1], Mumbai: [72.88, 19.08, 0, 1], Pune: [73.86, 18.4, 1, 1], "Hubballi": [75.12, 15.36, 0], Bengaluru: [77.59, 12.97, 0, 1], Chennai: [80.27, 13.08, 1, 1], Agra: [78.01, 27.18, 1], Kanpur: [80.33, 26.45, 1], Varanasi: [82.97, 25.32, 1], Kolkata: [88.36, 22.57, 0, 1, -24], Nagpur: [79.09, 21.15, 0, 0, -14], Raipur: [81.63, 21.25, 1, 0, -14], Sambalpur: [83.97, 21.47, 1, 0, -14], Bhubaneswar: [85.82, 20.3, 1, 1], Visakhapatnam: [83.22, 17.69, 1], Vijayawada: [80.65, 16.51, 1, 0, 16], Hyderabad: [78.49, 17.39, 1, 1, -12], Madurai: [78.12, 9.93, 1] };
  const N = {
    "NH-16": [["Kolkata", "Bhubaneswar", "Visakhapatnam", "Vijayawada", "Chennai"], "Kolkata to Chennai along the east coast. Cyclone alerts from October to December can hold trucks at Srikakulam."],
    "NH-44": [["Srinagar", "Delhi NCR", "Agra", "Nagpur", "Hyderabad", "Bengaluru", "Madurai"], "North to south through Nagpur. Winter fog north of Agra pushes night driving to daylight hours."],
    "NH-48": [["Delhi NCR", "Jaipur", "Udaipur", "Ahmedabad", "Surat", "Mumbai", "Pune", "Hubballi", "Bengaluru", "Chennai"], "Delhi to Chennai by way of Mumbai. City entry bans for heavy trucks decide the loading hour in Mumbai and Pune."],
    "NH-19": [["Delhi NCR", "Agra", "Kanpur", "Varanasi", "Kolkata"], "Delhi to Kolkata across the Gangetic plain. The quickest road for NCR to West Bengal house moves."],
    "NH-53": [["Surat", "Nagpur", "Raipur", "Sambalpur", "Bhubaneswar"], "West to east through Raipur and Sambalpur, joining the coast in Odisha."],
    "NH-65": [["Pune", "Hyderabad", "Vijayawada"], "Pune to Vijayawada through Hyderabad. The link between the western and coastal corridors."]
  };
  const pt = c => `${X(C[c][0])} ${Y(C[c][1])}`;
  $("#map").innerHTML = `<svg viewBox="-32 -5 812 775" role="img" aria-label="Schematic of six national highway corridors linking Indian cities">${Object.entries(N).map(([k, v]) => `<path class="nhw" data-n="${k}" d="M${v[0].map(pt).join("L")}"/><path class="hit" data-n="${k}" d="M${v[0].map(pt).join("L")}"/>`).join("")}<line id="spur"/>
    ${Object.entries(C).map(([k, [o, a, r, key, dy = 0]]) => `<g class="${key ? "key" : ""}">${key ? `<rect class="sq" x="${X(o) - 6}" y="${Y(a) - 6}" width="12" height="12"/>` : `<circle cx="${X(o)}" cy="${Y(a)}" r="4.5"/>`}<text x="${X(o) + (r ? 13 : -13)}" y="${Y(a) + 5 + dy}" text-anchor="${r ? "start" : "end"}">${k}</text></g>`).join("")}<circle id="mark" r="9" cx="-99" cy="-99"/></svg>`;
  let nh = ""; $("#nhs").innerHTML = Object.keys(N).map(k => `<button type="button" data-n="${k}" aria-pressed="false">${k}</button>`).join("");
  $(".map").addEventListener("click", e => { const n = e.target.dataset.n; if (!n) return; nh = nh === n ? "" : n; $$(".nhw").forEach(p => p.classList.toggle("on", p.dataset.n === nh)); $$("#nhs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.n === nh)); $("#nhinfo").textContent = nh ? N[nh][1] : "Schematic of highway corridors, not to survey scale."; });

  const pq = $("#pinq");
  function check() {
    pq.value = pq.value.replace(/\D/g, ""); const v = pq.value, a = $("#pinans"), m = $("#mark"), s = $("#spur"), p = S.pin(v);
    const at = p && !p.army && p.lon < 90.8 && p.lat < 32.2;
    m.setAttribute("cx", at ? X(p.lon) : -99); m.setAttribute("cy", at ? Y(p.lat) : -99);
    const hb = at && p.mode === "hub" && S.Z3[S.HUBS[p.hub]]; ["x1", "y1", "x2", "y2"].forEach((k, i) => s.setAttribute(k, hb ? [X(p.lon), Y(p.lat), X(hb.lon), Y(hb.lat)][i] : 0));
    if (v.length < 6) { a.innerHTML = `<h3>Direct or via hub?</h3><p>Enter six digits. The answer covers the route type and what we need at the gate.</p>`; return; }
    if (!p) { a.innerHTML = `<h3>No such PIN code</h3><p>${h(v)} does not match an Indian postal circle. Check the digits, or call <a data-tel="phone"></a>.</p>`; return S.bind(); }
    const T = { direct: ["Direct, door to door", `One sealed truck from your gate to the next. No unloading on the way.`], hub: [`Hub to hub, via ${p.hub}`, `${p.hub} is about ${p.hubKm} km away. Shared loads are consolidated there and the last leg runs on a smaller truck. A whole truck can still come direct.`], call: ["Call before booking", `${p.why}. We confirm the route and date by phone.`] }[p.mode];
    a.innerHTML = `<span class="tag ${p.mode === "direct" ? "in" : "add"}">${h(T[0])}</span><h3>${h(p.city)}</h3><p>${h(T[1])}</p><ul class="bul" style="margin:.75rem 0 1.25rem"><li>We send a letter for your RWA with truck and crew details.</li><li>Service-lift slot is confirmed the day before loading.</li></ul><a class="btn" href="book.html?from=${v}">Start from this PIN code</a>`;
  }
  pq.oninput = check; $("#pinform").onsubmit = e => { e.preventDefault(); check(); }; check();

  // ---------- RWA letter
  const rw = $("#rwa"); rw.date.value = f.date.value; rw.date.min = today;
  const letter = () => { const v = k => rw[k].value.trim(), out = v("dir") === "out"; $("#letter").textContent = `To: The Secretary, ${v("soc") || "[society name]"}\nSubject: Permission to move ${out ? "out of" : "into"} flat ${v("flat") || "[flat number]"}\n\nI am moving ${out ? "out of" : "into"} the above flat on ${S.day(v("date"))}. ${D.company.name} will handle the goods. Please allow:\n\n1. Entry for one goods truck and crew. The truck number and crew names will reach you the evening before.\n2. Use of the service lift between 10 am and 5 pm, with padding fitted.\n3. ${out ? "An exit pass for household goods. My maintenance dues are cleared up to this month." : "Parking near the tower for unloading, up to four hours."}\n\nThe crew will use floor sheets in common areas and clear all packing waste.\n\n${v("name") || "[your name]"}\nMovers’ desk: ${S.tel(D.company.phone)}`; };
  rw.oninput = letter; rw.onsubmit = e => e.preventDefault(); letter(); $("#lcopy").onclick = () => S.copy($("#letter").textContent);

  // ---------- cost explorer
  const cf = $("#cost"); $("#csize").innerHTML = Object.entries(S.SIZES.home).map(([k, v]) => `<option value="${k}"${k === "bhk2" ? " selected" : ""}>${v[0]}, ${S.cftOf(v[1])} CFT</option>`).join("");
  let hot = "", last = {};
  function cost() {
    $("#cfl").textContent = cf.fl.value;
    const e = S.estimate({ service: "home", size: cf.size.value, items: S.SIZES.home[cf.size.value][1], from: "700091", to: "560066", pack: cf.pack.value, mode: cf.mode.value, floorFrom: cf.fl.value, date: cf.peak.checked ? "2026-01-30" : "2026-01-12" });
    const mx = Math.max(...e.lines.map(l => l.amt));
    $("#bars").innerHTML = e.lines.map(l => `<li class="${last.total && last[l.key] !== l.amt && l.key !== "gst" ? "hot" : ""}"><span>${h(l.label)}</span><span class="mono">${inr(l.amt)}</span><i style="--w:${Math.max(.6, l.amt / mx * 100)}%"></i></li>`).join("");
    $("#ctot").textContent = inr(e.total); last = { total: e.total }; e.lines.forEach(l => last[l.key] = l.amt);
  }
  cf.oninput = cost; cf.onsubmit = e => e.preventDefault(); cost();
  $("#pd").textContent = `About ${D.rates.coverDeclaredPct}% of declared value`; $("#pa").textContent = `About ${D.rates.coverAllRiskPct}% of declared value`;
  $("#no").innerHTML = [["Batteries and inverters", "Acid leaks and short circuits. Loose lithium packs and power banks travel with you."], ["LPG cylinders and flammables", "Surrender the cylinder to your gas agency. No paint, thinner, spirits or fireworks."], ["Jewellery, cash and documents", "No mover’s receipt can value these fairly. Carry them in your cabin bag."], ["Fuel beyond a quarter tank", "Bikes near empty, cars under a quarter. Excess is drained before loading, with you present."], ["Food that spoils", "Sealed dry groceries are fine. Open oil tins, pickles and frozen food are not."], ["Pets and people", "Goods trucks may not carry passengers or animals with household goods."]].map(n => `<li><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg><div><b>${n[0]}</b>${n[1]}</div></li>`).join("");

  // ---------- milestones
  const get = ["", "A list of every item with volume, and a price in writing.", "Label series such as C-001 to C-062, printed on the lorry receipt.", "Photo of the door with the seal number readable.", "Location, distance left and any change in arrival time.", "Both copies of the receipt signed. Claim window starts now."];
  let now = 1; const tl = () => $$("#tl > li").forEach((li, i) => { li.className = i + 1 < now ? "past" : i + 1 === now ? "now" : ""; $("button", li).setAttribute("aria-expanded", i + 1 === now); });
  $("#tl").innerHTML = S.STAGES.slice(1).map((s, i) => `<li><div><h3><button type="button" data-i="${i + 1}">${s[0]}</button></h3><div class="more"><div><p>${s[1]}</p><p><b>You receive:</b> ${get[i + 1]}</p></div></div></div></li>`).join(""); tl();
  $("#tl").onclick = e => { if (e.target.dataset.i) { now = +e.target.dataset.i; tl(); } };

  // ---------- callback and claim link
  const cb = $("#cb"); cb.onsubmit = e => { e.preventDefault(); const p = cb.phone.value.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""); if (!/^[6-9]\d{9}$/.test(p)) { $("#cberr").textContent = "Enter a 10-digit mobile number."; return cb.phone.focus(); } $("#cberr").textContent = ""; window.open(S.wa(D.company.whatsapp, `Callback request\nName: ${cb.name.value.trim() || "Not given"}\nMobile: ${p}`), "_blank", "noopener"); };
  const openClaim = () => { if (location.hash === "#claims") $("#claims").open = true; }; addEventListener("hashchange", openClaim); openClaim();
})();
