const WHATSAPP = "918093618732"; // number that receives the contact form
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);

// services: load the truck with the chosen service
$$(".svc button").forEach(b => b.onclick = () => {
  $$(".svc button").forEach(x => x.setAttribute("aria-pressed", x === b));
  $$(".load g[data-l]").forEach(g => g.classList.toggle("on", g.dataset.l === b.dataset.s));
});

// phone bar steps aside when the form is on screen
new IntersectionObserver(([e]) => $("#dock").classList.toggle("off", e.isIntersecting)).observe($("#contact"));

// contact form: opens WhatsApp with the message ready
const f = $("#f"), v = n => f.elements[n].value.trim();
const phone = () => v("phone").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
const rules = { name: () => v("name") ? "" : "Enter your name", phone: () => /^[6-9]\d{9}$/.test(phone()) ? "" : "Enter a 10-digit mobile number", from: () => v("from") ? "" : "Enter the city or area", to: () => v("to") ? "" : "Enter the city or area" };
const check = n => { const m = rules[n](); $("#e-" + n).textContent = m; f.elements[n].setAttribute("aria-invalid", !!m); return !m; };
f.oninput = e => { if (e.target.getAttribute("aria-invalid") === "true") check(e.target.name); };
f.onsubmit = e => {
  e.preventDefault();
  const bad = Object.keys(rules).filter(n => !check(n));
  if (bad.length) return f.elements[bad[0]].focus();
  const text = `Hello Sahani Packers and Movers, I need a quotation.\n\nName: ${v("name")}\nMobile: ${phone()}\nFrom: ${v("from")}\nTo: ${v("to")}${v("msg") ? "\nDetails: " + v("msg") : ""}`;
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  $("#said").textContent = "WhatsApp is opening with your message. Press send there to reach us. If it does not open, call 80936 18732.";
};
