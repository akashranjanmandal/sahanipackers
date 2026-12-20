import Hero from "@/components/Hero";
import FlowShowcase from "@/components/FlowShowcase";
import QuoteForm from "@/components/QuoteForm";
import { CityGrid, Faq, Head, Marquee, Prices, Services, TruckBand } from "@/components/Sections";

const FAQ: [string, string][] = [
  ["How much do packers and movers charge?", "Within a city, a 1 BHK usually starts near ₹6,000 and a 2 BHK near ₹10,000. Intercity moves depend on distance, items and truck size. Check your exact price online in two minutes."],
  ["Which cities do you serve?", "Sahani Packers and Movers runs an all-India service. We pick up from any city and deliver to any city, including smaller towns."],
  ["How early should I book?", "Two days ahead within a city and four to seven days for intercity moves. Book ten days ahead for month-end dates."],
  ["Is packing included?", "You choose. Add multi-layer packing, dismantling and assembly, or unpacking while booking and the price updates on the spot."],
  ["Can you move my car or bike?", "Yes. Cars and bikes travel on a carrier truck, secured for the road. They are never driven to the new city."],
  ["What can't be moved?", "Gas cylinders, fuel, batteries, flammable liquids, jewellery and cash. Keep valuables and documents with you."],
];

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <section id="services" className="sec"><div className="wrap"><Head k="Services" title="What are you moving?" /><Services /></div></section>
      <section id="how" className="sec tint"><div className="wrap"><Head k="How it works" title="Booked like a cab. Moved like it matters." /><FlowShowcase /></div></section>
      <section id="prices" className="sec"><div className="wrap"><Head k="Prices" title="Starting prices within a city" sub="Indicative, GST included. Your final price comes from your own item list." /><Prices /></div></section>
      <TruckBand />
      <section id="cities" className="sec"><div className="wrap"><Head k="Cities" title="Packers and movers near you" /><CityGrid /></div></section>
      <section id="faq" className="sec tint"><div className="wrap narrow"><Head k="FAQ" title="Questions people ask" /><Faq items={FAQ} /></div></section>
      <section id="quote" className="sec dark"><div className="wrap quote-wrap"><Head k="Free quote" title="Where are you moving?" sub="Two cities and a phone number. The estimate shows instantly." /><QuoteForm /></div></section>
    </>
  );
}
