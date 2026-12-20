export const SITE = {
  name: "Sahani Packers and Movers",
  short: "Sahani",
  url: "https://sahanipackersandmovers.com",
  phone: "8093618732",
  phone2: "6370643530",
  whatsapp: "918093618732",
};

export const tel = (p: string) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`;
export const waLink = (text: string) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
