import Link from "next/link";
import Image from "next/image";
import { CITIES } from "@/lib/cities";
import { SITE, tel, waLink } from "@/lib/site";

const TOP = ["delhi", "mumbai", "bengaluru", "hyderabad", "chennai", "kolkata", "pune", "bhubaneswar", "ahmedabad", "jaipur", "lucknow", "gurugram", "noida", "patna", "cuttack", "visakhapatnam"];

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-cols">
          <div>
            <Link href="/" className="logo foot-logo"><Image src="/logo.jpg" alt={SITE.name} width={966} height={378} /></Link>
            <p className="muted">House, office, car and bike shifting across India. Open 24×7.</p>
            <a className="foot-num" href={`tel:+91${SITE.phone}`}>{tel(SITE.phone)}</a>
            <a className="foot-num" href={`tel:+91${SITE.phone2}`}>{tel(SITE.phone2)}</a>
            <a className="link" href={waLink("Hello Sahani Packers and Movers, I want to shift.")} target="_blank" rel="noopener">Chat on WhatsApp</a>
          </div>
          <div>
            <h2 className="foot-h">Services</h2>
            <ul>
              <li><Link href="/book/?service=home">House shifting</Link></li>
              <li><Link href="/book/?service=office">Office relocation</Link></li>
              <li><Link href="/book/?service=vehicle">Car and bike transport</Link></li>
              <li><Link href="/book/?service=truck">Mini truck on hire</Link></li>
            </ul>
          </div>
          <div className="foot-cities">
            <h2 className="foot-h">Packers and movers in</h2>
            <ul>{TOP.map((s) => { const c = CITIES.find((x) => x.slug === s)!; return <li key={s}><Link href={`/packers-and-movers/${s}/`}>{c.name}</Link></li>; })}</ul>
            <Link className="link" href="/packers-and-movers/">All {CITIES.length} cities</Link>
          </div>
        </div>
        <div className="foot-end"><span>© {new Date().getFullYear()} {SITE.name}</span><span>Map data © OpenStreetMap contributors</span></div>
      </div>
    </footer>
  );
}
