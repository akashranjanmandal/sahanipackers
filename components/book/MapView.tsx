"use client";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, Polyline, TileLayer, ZoomControl, useMap } from "react-leaflet";
import type { Place } from "./geo";

const pin = (cls: string, txt: string) => L.divIcon({ className: "", html: `<span class="mpin ${cls}"><b>${txt}</b></span>`, iconSize: [36, 46], iconAnchor: [18, 44] });
const A = pin("a", "A"), B = pin("b", "B");
const TRUCK = L.divIcon({ className: "", html: `<span class="mtruck"><svg viewBox="0 0 32 20"><rect x="1" y="2" width="19" height="13" rx="2"/><path d="M20 6h6l5 5v4H20z"/><circle cx="7" cy="16" r="3"/><circle cx="25" cy="16" r="3"/></svg></span>`, iconSize: [44, 44], iconAnchor: [22, 22] });

function Fit({ from, to, coords }: { from: Place | null; to: Place | null; coords?: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    const pts: [number, number][] = coords && coords.length > 1 ? coords : ([from, to].filter(Boolean) as Place[]).map((p) => [p.lat, p.lon]);
    if (pts.length === 1) map.flyTo(pts[0], 13, { duration: 0.8 });
    else if (pts.length > 1) map.flyToBounds(L.latLngBounds(pts), { padding: [60, 60], duration: 0.9, maxZoom: 14 });
  }, [map, from, to, coords]);
  useEffect(() => {
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(map.getContainer());
    return () => ro.disconnect();
  }, [map]);
  return null;
}

export default function MapView({ from, to, coords, truck, onDrag }: {
  from: Place | null; to: Place | null; coords?: [number, number][]; truck?: [number, number] | null; onDrag?: (k: "from" | "to", lat: number, lon: number) => void;
}) {
  return (
    <MapContainer center={[22.6, 79.5]} zoom={5} zoomControl={false} className="lmap" attributionControl>
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
      <ZoomControl position="bottomright" />
      {coords && coords.length > 1 && <><Polyline positions={coords} pathOptions={{ color: "#14171A", weight: 7, opacity: 0.18 }} /><Polyline positions={coords} pathOptions={{ color: "#D95D1E", weight: 4 }} /></>}
      {from && <Marker position={[from.lat, from.lon]} icon={A} draggable={!!onDrag} eventHandlers={{ dragend: (e) => { const p = e.target.getLatLng(); onDrag?.("from", p.lat, p.lng); } }} />}
      {to && <Marker position={[to.lat, to.lon]} icon={B} draggable={!!onDrag} eventHandlers={{ dragend: (e) => { const p = e.target.getLatLng(); onDrag?.("to", p.lat, p.lng); } }} />}
      {truck && <Marker position={truck} icon={TRUCK} zIndexOffset={1000} />}
      <Fit from={from} to={to} coords={coords} />
    </MapContainer>
  );
}
