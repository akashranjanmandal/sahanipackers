import type { Metadata } from "next";
import { Suspense } from "react";
import BookFlow from "@/components/book/BookFlow";

export const metadata: Metadata = {
  title: "Check Price and Book Packers and Movers Online",
  description: "Pin pickup and drop on the map, add your items and see the moving price instantly. House, office, car and bike shifting across India.",
  alternates: { canonical: "/book/" },
};

export default function Book() {
  return <Suspense fallback={<div className="book" />}><BookFlow /></Suspense>;
}
