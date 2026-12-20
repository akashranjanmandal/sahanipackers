/* Booking: route > goods > truck > details > confirmation */
(() => {
  const S = SPM, { $, $$, h, inr, D } = S, Q = new URLSearchParams(location.search), desk = Q.has("desk");
  const today = S.iso(new Date()), app = $("#app");
  const size0 = (s, z) => S.SIZES[s][z] ? z : Object.keys(S.SIZES[s])[s === "home" ? 2 : 0];
  let b = S.clean({ ...Object.fromEntries(Q), at: 0 });
  b.size = size0(b.service, Q.get("size")); b.items = { ...S.SIZES[b.service][b.size][1] }; b.date ||= S.iso(Date.now() + 7 * 864e5); if (b.date < today) b.date = today;
  if (b.service === "goods") b.pack = "none"; b.liftFrom = b.liftTo = true;
  let step = 0, picked = false;
  const STEPS = ["Route", "Goods", "Truck", "Details"];
  const radios = (n, o, v) => Object.entries(o).map(([k, t]) => `<label><input type="radio" name="${n}" value="${k}"${k === v ? " checked" : ""}><span>${h(Array.isArray(t) ? t[0] : t)}</span></label>`).join("");
  const isV = () => b.service === "vehicle";

  const stop = (k, title) => `<div class="stop"><h3>${title}</h3><div class="two"><div><label><span>PIN code</span><input class="pin" name="${k === "From" ? "from" : "to"}" value="${h(b[k === "From" ? "from" : "to"])}" inputmode="numeric" maxlength="6" autocomplete="off" aria-describedby="h${k}"></label><p class="hint" id="h${k}" aria-live="polite"></p></div>
    <label><span>Flat, building, street</span><input name="addr${k}" value="${h(b["addr" + k])}" maxlength="200" autocomplete="off"></label></div>
    ${isV() ? "" : `<div class="two"><label><span>Floor (0 for ground)</span><input type="number" name="floor${k}" min="0" max="60" inputmode="numeric" value="${b["floor" + k]}"></label><label class="check" style="align-self:end;min-height:3rem;align-items:center"><input style="margin:0" type="checkbox" name="lift${k}"${b["lift" + k] ? " checked" : ""}><span style="margin:0">Lift takes furniture</span></label></div>`}</div>`;
  const V = [
    () => `<fieldset><legend>What do you need?</legend><div class="seg">${radios("service", S.SERVICES, b.service)}</div></fieldset>${stop("From", "Pickup")}${stop("To", "Delivery")}`,
    () => isV() ? `<h2>Which vehicle?</h2><div class="seg">${radios("size", S.SIZES.vehicle, b.size)}</div><ul class="bul"><li>Keep copies of the RC, insurance and PUC ready.</li><li>Leave the tank under a quarter. Remove the FASTag and loose accessories.</li><li>We note odometer and scratches with you before loading.</li></ul>`
      : `<div><h2>What is going?</h2><p class="soft">Start from a size, then correct the count. Volume decides the truck.</p></div><div class="seg">${radios("size", S.SIZES[b.service], b.size)}</div><ul class="items">${Object.entries(S.ITEMS).map(([k, [n]]) => `<li><span>${n}</span><span class="stepper"><button type="button" data-it="${k}" data-d="-1" aria-label="One less: ${n}">−</button><output id="i_${k}">${b.items[k] || 0}</output><button type="button" data-it="${k}" data-d="1" aria-label="One more: ${n}">+</button></span></li>`).join("")}</ul><p>Total volume <output id="vol"></output></p>
        ${b.service === "goods" ? `<label class="check"><input type="checkbox" name="loaders"${b.loaders ? " checked" : ""}><span style="margin:0">Send a crew to load and unload</span></label>` : `<fieldset><legend>Packing grade</legend><div class="seg">${radios("pack", { basic: "Basic", standard: "Standard", full: "Full" }, b.pack)}</div><p class="hint">Basic wraps furniture only. Standard adds cartons and fragile wrap. Full adds unpacking and waterproof film.</p></fieldset>`}`,
    () => {
      if (isV()) { const e = S.estimate(b); return `<h2>Your carrier</h2><div class="veh"><label><span></span><span><b>${e.lines[0].label}</b><small>${e.lines[0].note}. ${e.days}.</small></span><span class="mono">${inr(e.total)}</span><input type="radio" name="opt" checked></label></div>${cover()}`; }
      const base = S.estimate({ ...b, truck: "", mode: "dedicated" }), cur = S.estimate(b), rows = [];
      if (base.km > 250 && b.service !== "goods") { const e = S.estimate({ ...b, mode: "shared" }); rows.push(`<label><span>${S.truckSVG({ ft: 20, h: 8, body: "closed" })}</span><span><b>Shared space</b><small>Your own sealed partition in a larger truck. ${e.days}.</small></span><span class="mono">${inr(e.total)}</span><input type="radio" name="opt" value="shared"${cur.shared ? " checked" : ""}></label>`); }
      D.trucks.forEach((t, i) => { const fits = t.cft * .9 >= base.cft || i === D.trucks.length - 1, e = fits && S.estimate({ ...b, truck: t.id, mode: "dedicated" }); rows.push(`<label><span>${S.truckSVG(t)}</span><span><b>${h(t.name)}${fits && e.trips > 1 ? ` × ${e.trips}` : ""}</b><small>${t.ft} × ${t.w} × ${t.h} ft, up to ${(t.kg / 1000).toLocaleString("en-IN")} tonne. ${!fits ? `Too small for ${base.cft} CFT.` : e.days + (t === base.truck ? ". Best fit." : ".")}</small></span><span class="mono">${fits ? inr(e.total) : ""}</span><input type="radio" name="opt" value="${h(t.id)}"${!fits ? " disabled" : !cur.shared && cur.truck === t ? " checked" : ""}></label>`); });
      return `<div><h2>Choose the truck</h2><p class="soft">Drawn to one scale. Each price is the full move, GST included.</p></div><div class="veh">${rows.join("")}</div>${cover()}`;
    },
    () => `<h2>Date and contact</h2><div class="two"><div><label><span>Loading date</span><input type="date" name="date" min="${today}" value="${b.date}"></label><p class="hint" id="hd" aria-live="polite"></p></div><fieldset><legend>Crew arrives</legend><div class="seg">${radios("slot", S.SLOTS, b.slot)}</div></fieldset></div>
      <div class="two"><label><span>${desk ? "Customer name" : "Your name"}</span><input name="name" value="${h(b.name)}" autocomplete="name" maxlength="80"></label><label><span>Mobile with WhatsApp</span><input name="phone" value="${h(b.phone)}" inputmode="tel" autocomplete="tel-national" maxlength="14"></label></div>
      <label><span>Gate rules, lift timings, fragile items (optional)</span><textarea name="notes" rows="3" maxlength="400">${h(b.notes)}</textarea></label><p class="small soft">${desk ? "Saved straight to the bookings list." : "Nothing is charged now. We call to fix the video survey, then confirm the price in writing."}</p>`
  ];
  const cover = () => `<fieldset><legend>Transit cover</legend><div class="seg">${radios("cover", S.COVERS, b.cover)}</div></fieldset><label id="valw"${b.cover === "none" ? " hidden" : ""}><span>Total value of goods (₹)</span><input type="number" name="value" min="0" step="1000" inputmode="numeric" value="${b.value || ""}" placeholder="200000"></label>`;

  function draw(focus) {
    app.innerHTML = `<h1>${desk ? "Add a booking" : "Book a move"}</h1><div class="book"><div><div class="steps">${STEPS.map((s, i) => `<button type="button" data-go="${i}" class="${i < step ? "done" : ""}"${i === step ? ' aria-current="step"' : ""}>${s}</button>`).join("")}</div>
      <form id="f" novalidate><div class="pane">${V[step]()}</div><p class="hint err" id="err" role="alert"></p><div class="nav">${step ? `<button class="btn line" type="button" data-go="${step - 1}">Back</button>` : `<a class="btn line" href="${desk ? "admin.html" : "index.html"}">Cancel</a>`}<button class="btn">${["Continue to goods", isV() ? "Continue to carrier" : "Choose truck", "Continue to details", desk ? "Save booking" : "Confirm booking"][step]}</button></div></form></div><aside class="${step === 3 ? "" : "hide-m"}" id="side"></aside></div>`;
    side(); hints(); if (focus) { scrollTo(0, 0); $("[aria-current=step]").focus({ preventScroll: true }); }
  }
  function side() {
    const e = S.estimate(b), fb = $("#farebar"); if ($("#vol")) $("#vol").textContent = S.cftOf(b.items) + " CFT";
    $("#side").innerHTML = `<div class="docket"><header><h2>Estimate</h2>${e ? `<span class="mono">${e.km.toLocaleString("en-IN")} km</span>` : ""}</header><div class="in">${e ? `<p><b>${h(S.pin(b.from).city)} to ${h(S.pin(b.to).city)}</b><br><span class="soft">${h(S.goodsLine(b))}</span></p><table class="lines"><tbody>${e.lines.map(l => `<tr><td>${h(l.label)}<small>${h(l.note)}</small></td><td>${inr(l.amt)}</td></tr>`).join("")}</tbody></table><div class="sum"><span>Estimate</span><b>${inr(e.total)}</b></div><p class="small soft" style="margin-top:.6rem">On the road: ${e.days}. Final price is fixed after the video survey.</p>` : `<p class="soft">Enter both PIN codes to see distance, truck and each charge.</p>`}</div></div>`;
    fb.hidden = !e; document.body.style.paddingBottom = ""; if (e) fb.innerHTML = `<span><b>${inr(e.total)}</b><span class="small">GST included, ${e.days.toLowerCase()}</span></span><span class="mono">${e.km.toLocaleString("en-IN")} km</span>`;
  }
  function hints() {
    for (const k of ["From", "To"]) { const el = $("#h" + k); if (!el) continue; const v = b[k.toLowerCase()], p = S.pin(v); el.className = "hint " + (p && !p.army ? "ok" : v.length === 6 ? "err" : ""); el.textContent = p ? p.army ? "Army Post Office PIN. Use the nearest civil PIN code." : p.city + (p.mode === "direct" ? ", direct route" : p.mode === "hub" ? `, via ${p.hub} hub` : ", we confirm the route by phone") : v.length === 6 ? "This PIN code is not in the postal list." : ""; }
    if ($("#hd")) $("#hd").textContent = S.isPeak(b.date) ? `Month-end date. The 4th to the 26th costs about ${D.rates.peakPct}% less on truck and crew.` : "";
  }
  function valid(n) {
    if (n >= 0 && !S.estimate(b)) return [0, "Enter a valid pickup and delivery PIN code.", S.pin(b.from) && !S.pin(b.from).army ? "to" : "from"];
    if (n >= 0 && n !== -1 && (!b.addrFrom.trim() || !b.addrTo.trim())) return [0, "Add the building and street at both ends so the crew can check truck access.", b.addrFrom.trim() ? "addrTo" : "addrFrom"];
    if (n >= 1 && !isV() && !S.cftOf(b.items)) return [1, "Add at least one item.", null];
    if (n >= 2 && b.cover !== "none" && !b.value) return [2, "Enter the value of goods, or choose No cover.", "value"];
    if (n >= 3 && (!b.date || b.date < today)) return [3, "Choose today or a later date.", "date"];
    if (n >= 3 && b.name.trim().length < 2) return [3, "Enter a name for the booking.", "name"];
    if (n >= 3 && !/^[6-9]\d{9}$/.test(b.phone)) return [3, "Enter a 10-digit mobile number.", "phone"];
  }
  const go = n => { const bad = n > step && valid(n - 1); if (bad) { if (bad[0] !== step) { step = bad[0]; draw(); } $("#err").textContent = bad[1]; if (bad[2]) $(`[name=${bad[2]}]`).focus(); return false; } if (n < 4) { step = n; draw(true); } return true; };

  app.addEventListener("input", e => {
    const t = e.target, n = t.name; if (!n || step > 3) return;
    $("#err").textContent = "";
    if (n === "from" || n === "to") b[n] = t.value = t.value.replace(/\D/g, "");
    else if (n === "service") { b.service = t.value; b.size = size0(b.service); b.items = { ...S.SIZES[b.service][b.size][1] }; b.pack = b.service === "goods" ? "none" : "standard"; b.truck = ""; b.mode = "dedicated"; draw(); $(`[name=service][value=${b.service}]`).focus(); return; }
    else if (n === "size") { b.size = t.value; b.items = { ...S.SIZES[b.service][b.size][1] }; b.truck = ""; for (const k in S.ITEMS) if ($("#i_" + k)) $("#i_" + k).textContent = b.items[k] || 0; }
    else if (n === "opt") { if (t.value === "shared") b.mode = "shared"; else if (t.value !== "on") { b.mode = "dedicated"; b.truck = t.value; } }
    else if (n === "phone") b.phone = t.value.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    else if (t.type === "checkbox") b[n] = t.checked;
    else if (t.type === "number") b[n] = Math.max(0, +t.value || 0);
    else b[n] = t.value;
    if (n === "cover") $("#valw").hidden = b.cover === "none";
    side(); hints();
  });
  // refresh fares only: a full redraw on blur would swallow the click on Continue
  app.addEventListener("change", e => { if (["cover", "value"].includes(e.target.name)) { const d = document.createElement("div"); d.innerHTML = V[2](); const now = $$(".veh .mono", app); $$(".veh .mono", d).forEach((m, i) => now[i].textContent = m.textContent); } });
  app.addEventListener("click", e => {
    const g = e.target.closest("[data-go]"), i = e.target.closest("[data-it]");
    if (g) go(+g.dataset.go);
    if (i) { const k = i.dataset.it; b.items[k] = Math.min(999, Math.max(0, (b.items[k] || 0) + +i.dataset.d)); $("#i_" + k).textContent = b.items[k]; b.truck = ""; side(); }
  });
  app.addEventListener("submit", e => { e.preventDefault(); if (step < 3) return go(step + 1); if (go(4)) confirm(); });

  function confirm() {
    const est = S.estimate(b); b.ref = S.newRef(); b.at = Date.now(); b.stage = 0; if (est.truck && !est.shared) b.truck = est.truck.id; b.log = [{ s: 0, t: b.at, n: "" }]; b = S.clean(b);
    const ok = S.saveBooking(b); if (desk && ok) { location.href = "admin.html#b=" + b.ref; return; }
    const { log, at, ref, ...rest } = b, link = `${S.base()}admin.html#import=${S.pack(S.slim({ ref, at, ...rest }))}`;
    const msg = `New booking ${b.ref}\n${b.name}, ${b.phone}\n\nFrom: ${b.addrFrom}, ${b.from} (${S.pin(b.from).city})\nTo: ${b.addrTo}, ${b.to} (${S.pin(b.to).city})\nGoods: ${S.goodsLine(b)}\nTruck: ${est.lines[0].label}\nLoading: ${S.day(b.date)}, ${S.SLOTS[b.slot]}\nEstimate shown: ${inr(est.total)}${b.notes ? "\nNote: " + b.notes : ""}\n\nFor Sahani desk: ${link}`;
    step = 4; $("#farebar").hidden = true;
    app.innerHTML = `<div class="book"><div style="display:grid;gap:1.25rem"><h1 style="margin:0" tabindex="-1" id="done">One step left: send it to our desk</h1><p>Your booking is filled in. Press the button and WhatsApp opens with the details ready. Our desk receives the booking once you press send there.</p><p class="refno">${b.ref}</p><div class="row"><a class="btn" id="send" target="_blank" rel="noopener" href="${h(S.wa(D.company.whatsapp, msg))}">Send booking on WhatsApp</a></div><p class="small soft">No WhatsApp? Call <a data-tel="phone" class="mono"></a> and read out the reference.${ok ? "" : " This browser did not save a copy, so please note the reference."}</p>
      <ol class="bul"><li>We call back to fix a video survey of every room.</li><li>You get the final price in writing and pay the advance.</li><li>Truck number and crew names arrive the evening before loading.</li></ol><p><a class="link" href="track.html#b=${b.ref}">Open booking page</a></p></div>
      <aside><div class="docket"><header><h2>Booking</h2></header><div class="in"><dl class="kv"><dt>From</dt><dd>${h(b.addrFrom)}, ${b.from}</dd><dt>To</dt><dd>${h(b.addrTo)}, ${b.to}</dd><dt>Goods</dt><dd>${h(S.goodsLine(b))}</dd><dt>Truck</dt><dd>${h(est.lines[0].label)}</dd><dt>Loading</dt><dd>${S.day(b.date)}, ${S.SLOTS[b.slot]}</dd></dl><div class="sum"><span>Estimate</span><b>${inr(est.total)}</b></div></div></div></aside></div>`;
    S.bind(); scrollTo(0, 0); $("#done").focus();
  }
  draw(); S.bind();
})();
