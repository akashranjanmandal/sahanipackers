/* Tracking: #s=<status link from staff>, or #b=<ref> for bookings made on this browser */
(() => {
  const S = SPM, { $, h, D } = S, app = $("#app");
  function view(b, shared) {
    const a = S.pin(b.from), z = S.pin(b.to), last = t => b.log.filter(l => l.s === t).pop(), mp = b.managerPhone || D.company.phone, up = b.log.reduce((m, l) => Math.max(m, l.t), 0);
    app.innerHTML = `<h1>${h(a?.city || b.from)} to ${h(z?.city || b.to)}</h1><div class="ms"><div>${b.cancelled ? `<p class="note" style="margin-bottom:1.5rem">This booking is cancelled.</p>` : ""}<ol class="tl">${S.STAGES.map((s, i) => { const l = last(i); return `<li class="${i < b.stage ? "past" : i === b.stage ? "now" : ""}"${i === b.stage ? ' aria-current="step"' : ""}><div><h3>${s[0]}</h3>${i <= b.stage && l ? `<p class="mono soft">${S.when(l.t)}</p>` : ""}${i <= b.stage && l?.n ? `<p>${h(l.n)}</p>` : i === b.stage ? `<p class="soft">${s[1]}</p>` : ""}</div></li>`; }).join("")}</ol></div>
      <aside class="card"><p class="refno" style="font-size:1.25rem">${h(b.ref)}</p><dl class="kv"><dt>Loading</dt><dd>${S.day(b.date)}</dd>${b.truckNo ? `<dt>Truck</dt><dd class="mono">${h(b.truckNo)}</dd>` : ""}${b.seal ? `<dt>Seal</dt><dd class="mono">${h(b.seal)}</dd>` : ""}</dl><hr><h3>${b.manager ? h(b.manager) : "Move manager"}</h3><p class="small">${b.manager ? "Your move manager until the last carton is signed for." : "Assigned when your price is confirmed. Until then, call the desk."}</p><a class="btn" href="tel:+91${mp}">Call ${S.tel(mp)}</a><a class="btn line" target="_blank" rel="noopener" href="${h(S.wa(D.company.whatsapp, `Booking ${b.ref}: I need an update.`))}">Ask on WhatsApp</a><p class="small soft">${up ? `Last update ${S.when(up)}. ` : ""}${shared ? "This page shows the status in the latest link we sent you. Open the newest WhatsApp message for the newest status." : "Status changes arrive on WhatsApp with a fresh link."}</p></aside></div>${shared ? "" : `<p style="margin-top:2rem"><a class="link" href="track.html#">All bookings on this phone</a></p>`}`;
  }
  function list() {
    const L = S.bookings();
    app.innerHTML = `<h1>Track a move</h1><div class="ms"><div>${L.length ? `<h2 style="font-size:1.6rem;margin-bottom:1rem">Booked on this device</h2>${L.map(b => `<a class="bk" style="text-decoration:none" href="#b=${b.ref}"><b>${h(S.pin(b.from)?.city)} to ${h(S.pin(b.to)?.city)}</b><span class="small">${b.cancelled ? "Cancelled" : S.STAGES[b.stage][0]}</span><span class="mono soft">${b.ref}</span><span class="soft">${S.day(b.date)}</span></a>`).join("")}` : `<p>Open the tracking link in our latest WhatsApp message to see where your goods are. Bookings made in this browser also appear here.</p><p style="margin-top:1.25rem"><a class="btn" href="book.html">Book a move</a></p>`}</div>
      <aside class="card"><h3>Can’t find the link?</h3><label><span>Booking reference</span><input id="r" class="mono" placeholder="SPM-261217-K7QF" autocomplete="off" maxlength="15"></label><button class="btn" id="ask" type="button">Ask for status on WhatsApp</button><p class="small">Or call <a data-tel="phone" class="mono"></a>, open 24×7.</p></aside></div>`;
    S.bind(); $("#ask").onclick = () => window.open(S.wa(D.company.whatsapp, `Please send the tracking link for booking ${$("#r").value.trim() || "(reference not at hand)"}.`), "_blank", "noopener");
  }
  function route() {
    const [k, v] = location.hash.slice(1).split("=");
    if (k === "s") { const b = S.unpack(v || ""); if (b && b.ref) return view(b, true); list(); return S.toast("That link is incomplete. Open it again from WhatsApp."); }
    const b = k === "b" && S.bookings().find(x => x.ref === v); b ? view(b) : list();
  }
  addEventListener("hashchange", route); S.bind(); route();
})();
