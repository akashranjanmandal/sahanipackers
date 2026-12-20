import Link from "next/link";
export default function NotFound() {
  return <section className="sec page-top"><div className="wrap narrow center"><h1>This page moved out.</h1><p className="lede">Head back home or book your move.</p><p className="hero-cta" style={{ justifyContent: "center" }}><Link className="btn" href="/">Home</Link><Link className="btn ghost" href="/book/">Book your move</Link></p></div></section>;
}
