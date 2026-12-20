"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SITE, tel } from "@/lib/site";

const NAV = [["Services", "/#services"], ["How it works", "/#how"], ["Prices", "/#prices"], ["Cities", "/packers-and-movers/"], ["FAQ", "/#faq"]];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => {
    const on = () => setScrolled(scrollY > 8);
    on(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  const app = path.startsWith("/book");

  return (
    <header className={`top${scrolled ? " scrolled" : ""}${app ? " app" : ""}`}>
      <div className="wrap top-in">
        <Link href="/" className="logo" aria-label={`${SITE.name}, home`}><Image src="/logo.jpg" alt="" width={966} height={378} priority /></Link>
        {!app && <nav className="nav" aria-label="Main">{NAV.map(([l, h]) => <Link key={h} href={h}>{l}</Link>)}</nav>}
        <div className="top-act">
          <a className="top-tel" href={`tel:+91${SITE.phone}`}><span className="dot" />{tel(SITE.phone)}</a>
          {!app && <Link className="btn sm" href="/book/">Book now</Link>}
          {!app && <button className="burger" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}><span /><span /></button>}
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="menu" className="menu" aria-label="Mobile" initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}>
            <div className="wrap">{NAV.map(([l, h]) => <Link key={h} href={h} onClick={() => setOpen(false)}>{l}</Link>)}</div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
