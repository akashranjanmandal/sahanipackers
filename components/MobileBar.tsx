"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/site";

export default function MobileBar() {
  if (usePathname().startsWith("/book")) return null;
  return (
    <div className="mbar">
      <a className="btn ghost" href={`tel:+91${SITE.phone}`}>Call now</a>
      <Link className="btn" href="/book/">Book now</Link>
    </div>
  );
}
