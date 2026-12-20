export type City = { slug: string; name: string; state: string; lat: number; lon: number; nh: string[]; areas: string[] };

// name|state|lat|lon|highways|localities
const RAW = `Delhi|Delhi|28.61|77.21|NH-44,NH-48,NH-19|Dwarka,Rohini,Saket,Laxmi Nagar,Janakpuri,Vasant Kunj
Gurugram|Haryana|28.46|77.03|NH-48|DLF Phase 1,Sohna Road,Golf Course Road,Sector 56,Palam Vihar,Sector 49
Noida|Uttar Pradesh|28.54|77.39|NH-19,NH-9|Sector 62,Sector 18,Sector 137,Noida Extension,Sector 50,Sector 75
Ghaziabad|Uttar Pradesh|28.67|77.45|NH-9,NH-34|Indirapuram,Vaishali,Raj Nagar Extension,Crossings Republik,Kaushambi,Vasundhara
Faridabad|Haryana|28.41|77.31|NH-19|Sector 15,Greater Faridabad,NIT,Sector 21,Ballabgarh,Sector 86
Mumbai|Maharashtra|19.08|72.88|NH-48,NH-66|Andheri,Powai,Bandra,Thane,Borivali,Chembur
Navi Mumbai|Maharashtra|19.03|73.03|NH-48,NH-348|Vashi,Kharghar,Nerul,Panvel,Airoli,Belapur
Thane|Maharashtra|19.22|72.98|NH-48,NH-160|Ghodbunder Road,Majiwada,Kolshet,Hiranandani Estate,Wagle Estate,Kalwa
Pune|Maharashtra|18.52|73.86|NH-48,NH-65|Hinjewadi,Baner,Kharadi,Wakad,Hadapsar,Viman Nagar
Nagpur|Maharashtra|21.15|79.09|NH-44,NH-53|Dharampeth,Manish Nagar,Sitabuldi,Wardha Road,Hingna,Besa
Nashik|Maharashtra|20.0|73.79|NH-60,NH-160|Gangapur Road,College Road,Indira Nagar,Panchavati,Satpur,Nashik Road
Aurangabad|Maharashtra|19.88|75.34|NH-52,NH-753|CIDCO,Garkheda,Waluj,Jalna Road,Osmanpura,Beed Bypass
Bengaluru|Karnataka|12.97|77.59|NH-44,NH-48,NH-75|Whitefield,HSR Layout,Electronic City,Koramangala,Indiranagar,Hebbal
Mysuru|Karnataka|12.3|76.64|NH-275,NH-766|Vijayanagar,Kuvempunagar,Hebbal,Gokulam,JP Nagar,Bogadi
Mangaluru|Karnataka|12.87|74.84|NH-66,NH-75|Kadri,Bejai,Surathkal,Kankanady,Derebail,Pumpwell
Hubballi|Karnataka|15.36|75.12|NH-48,NH-67|Vidyanagar,Gokul Road,Keshwapur,Navanagar,Old Hubli,Unkal
Hyderabad|Telangana|17.39|78.49|NH-44,NH-65,NH-163|Gachibowli,Kondapur,Madhapur,Kukatpally,Banjara Hills,LB Nagar
Warangal|Telangana|17.97|79.59|NH-163|Hanamkonda,Kazipet,Subedari,Hunter Road,Nakkalagutta,Machilipatnam Road
Chennai|Tamil Nadu|13.08|80.27|NH-16,NH-48,NH-32|OMR,Velachery,Anna Nagar,Tambaram,Porur,Adyar
Coimbatore|Tamil Nadu|11.02|76.96|NH-544,NH-948|RS Puram,Saravanampatti,Peelamedu,Gandhipuram,Singanallur,Vadavalli
Madurai|Tamil Nadu|9.93|78.12|NH-44,NH-38|Anna Nagar,KK Nagar,Thiruparankundram,Vilangudi,Tallakulam,Bypass Road
Tiruchirappalli|Tamil Nadu|10.79|78.7|NH-38,NH-81|Thillai Nagar,Srirangam,KK Nagar,Cantonment,Woraiyur,Puthur
Kochi|Kerala|9.93|76.27|NH-66,NH-544|Kakkanad,Edappally,Vyttila,Kaloor,Fort Kochi,Aluva
Thiruvananthapuram|Kerala|8.52|76.94|NH-66|Technopark,Kowdiar,Pattom,Vazhuthacaud,Kazhakoottam,Peroorkada
Kozhikode|Kerala|11.26|75.78|NH-66,NH-766|Mavoor Road,Nadakkavu,West Hill,Medical College,Feroke,Chevayur
Kolkata|West Bengal|22.57|88.36|NH-16,NH-19,NH-12|Salt Lake,New Town,Behala,Park Street,Garia,Dum Dum
Howrah|West Bengal|22.59|88.31|NH-16,NH-19|Shibpur,Santragachi,Liluah,Bally,Dasnagar,Domjur
Durgapur|West Bengal|23.52|87.31|NH-19|City Centre,Bidhannagar,Benachity,A-Zone,Muchipara,Steel Township
Siliguri|West Bengal|26.71|88.43|NH-10,NH-27|Pradhan Nagar,Sevoke Road,Matigara,Hakimpara,Champasari,Burdwan Road
Bhubaneswar|Odisha|20.3|85.82|NH-16|Patia,Chandrasekharpur,Saheed Nagar,Nayapalli,Khandagiri,Jaydev Vihar
Cuttack|Odisha|20.46|85.88|NH-16|Buxi Bazaar,CDA Sector 9,Badambadi,Link Road,Bidanasi,Jobra
Sambalpur|Odisha|21.47|83.97|NH-53,NH-55|Ainthapali,Budharaja,Burla,Modipara,Dhanupali,Khetrajpur
Rourkela|Odisha|22.26|84.85|NH-143,NH-320|Civil Township,Sector 19,Uditnagar,Koel Nagar,Basanti Colony,Chhend
Berhampur|Odisha|19.31|84.79|NH-16|Gosaninuagaon,Gandhinagar,Lanjipalli,Ambapua,Engineering School Road,Big Bazaar
Puri|Odisha|19.81|85.83|NH-316|Grand Road,Chakratirtha Road,Baliapanda,Swargadwar,Bali Sahi,Station Road
Balasore|Odisha|21.49|86.93|NH-16|Sahadevkhunta,Motiganj,Chandipur Road,Bhaskarganj,Remuna Golei,Industrial Estate
Visakhapatnam|Andhra Pradesh|17.69|83.22|NH-16|MVP Colony,Madhurawada,Gajuwaka,Seethammadhara,Rushikonda,Dwaraka Nagar
Vijayawada|Andhra Pradesh|16.51|80.65|NH-16,NH-65|Benz Circle,Patamata,Governorpet,Gunadala,Moghalrajpuram,Poranki
Tirupati|Andhra Pradesh|13.63|79.42|NH-71,NH-140|Tiruchanur,Renigunta Road,AIR Bypass Road,Korlagunta,Balaji Colony,Alipiri
Ahmedabad|Gujarat|23.02|72.57|NH-48,NH-147|Satellite,Prahlad Nagar,Bopal,Maninagar,Gota,Chandkheda
Surat|Gujarat|21.17|72.83|NH-48,NH-53|Adajan,Vesu,Pal,Varachha,Athwa,Katargam
Vadodara|Gujarat|22.31|73.18|NH-48|Alkapuri,Gotri,Akota,Manjalpur,Vasna Road,Karelibaug
Rajkot|Gujarat|22.3|70.8|NH-27|Kalawad Road,Raiya Road,University Road,Mavdi,Yagnik Road,Gondal Road
Jaipur|Rajasthan|26.91|75.79|NH-48,NH-21,NH-52|Malviya Nagar,Vaishali Nagar,Mansarovar,Jagatpura,C-Scheme,Sitapura
Jodhpur|Rajasthan|26.24|73.02|NH-62,NH-25|Ratanada,Shastri Nagar,Paota,Sardarpura,Chopasni Housing Board,Basni
Udaipur|Rajasthan|24.58|73.71|NH-48,NH-58|Hiran Magri,Fatehpura,Sukher,Shobhagpura,Bhuwana,Pratap Nagar
Lucknow|Uttar Pradesh|26.85|80.95|NH-27,NH-30|Gomti Nagar,Hazratganj,Aliganj,Indira Nagar,Jankipuram,Ashiyana
Kanpur|Uttar Pradesh|26.45|80.33|NH-19,NH-27|Swaroop Nagar,Kakadeo,Kidwai Nagar,Kalyanpur,Civil Lines,Govind Nagar
Varanasi|Uttar Pradesh|25.32|82.97|NH-19,NH-31|Sigra,Lanka,Bhelupur,Mahmoorganj,Sarnath,Cantonment
Agra|Uttar Pradesh|27.18|78.01|NH-19,NH-44|Kamla Nagar,Sanjay Place,Dayal Bagh,Sikandra,Tajganj,Fatehabad Road
Prayagraj|Uttar Pradesh|25.44|81.85|NH-19,NH-30|Civil Lines,George Town,Jhusi,Naini,Tagore Town,Allahpur
Dehradun|Uttarakhand|30.32|78.03|NH-7,NH-307|Rajpur Road,Sahastradhara Road,Prem Nagar,Clement Town,Ballupur,Jakhan
Chandigarh|Chandigarh|30.73|76.78|NH-5,NH-152|Sector 17,Sector 35,Manimajra,Sector 22,IT Park,Sector 43
Ludhiana|Punjab|30.9|75.86|NH-44,NH-5|Sarabha Nagar,Model Town,Dugri,Ferozepur Road,BRS Nagar,Civil Lines
Amritsar|Punjab|31.63|74.87|NH-3,NH-354|Ranjit Avenue,Lawrence Road,Green Avenue,Majitha Road,Chheharta,Mall Road
Bhopal|Madhya Pradesh|23.26|77.41|NH-46,NH-146|Arera Colony,MP Nagar,Kolar Road,Hoshangabad Road,Bairagarh,Shahpura
Indore|Madhya Pradesh|22.72|75.86|NH-52,NH-47|Vijay Nagar,Palasia,Rau,Bhawarkua,Nipania,AB Road
Jabalpur|Madhya Pradesh|23.18|79.95|NH-34,NH-45|Napier Town,Wright Town,Vijay Nagar,Adhartal,Civic Centre,Ranjhi
Raipur|Chhattisgarh|21.25|81.63|NH-53,NH-30|Shankar Nagar,Telibandha,Devendra Nagar,Mowa,Amlidih,Naya Raipur
Bilaspur|Chhattisgarh|22.08|82.14|NH-130,NH-49|Vyapar Vihar,Mangla,Sarkanda,Torwa,Link Road,Seepat Road
Patna|Bihar|25.59|85.14|NH-19,NH-31,NH-22|Boring Road,Kankarbagh,Rajendra Nagar,Bailey Road,Danapur,Patliputra Colony
Ranchi|Jharkhand|23.34|85.31|NH-20,NH-43|Lalpur,Harmu,Kanke Road,Bariatu,Doranda,Morabadi
Jamshedpur|Jharkhand|22.8|86.2|NH-18,NH-33|Bistupur,Sakchi,Kadma,Sonari,Telco,Mango
Dhanbad|Jharkhand|23.8|86.43|NH-19,NH-18|Bank More,Hirapur,Saraidhela,Govindpur,Jharia,Steel Gate
Guwahati|Assam|26.14|91.74|NH-27,NH-17|Dispur,Beltola,Six Mile,Zoo Road,Paltan Bazaar,Khanapara
Goa|Goa|15.5|73.83|NH-66,NH-748|Panaji,Margao,Mapusa,Porvorim,Vasco da Gama,Ponda
Jammu|Jammu and Kashmir|32.73|74.86|NH-44|Gandhi Nagar,Trikuta Nagar,Channi Himmat,Bakshi Nagar,Talab Tillo,Janipur`;

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const CITIES: City[] = RAW.split("\n").map((r) => {
  const [name, state, lat, lon, nh, areas] = r.split("|");
  return { slug: slugify(name), name, state, lat: +lat, lon: +lon, nh: nh.split(","), areas: areas.split(",") };
});

export const cityBySlug = (s: string) => CITIES.find((c) => c.slug === s);
export const cityByName = (n: string) => CITIES.find((c) => c.name.toLowerCase() === n.trim().toLowerCase());

/** Straight-line distance stretched to a typical road distance. */
export function roadKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = Math.PI / 180;
  const x = Math.sin(((b.lat - a.lat) * R) / 2) ** 2 + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.sin(((b.lon - a.lon) * R) / 2) ** 2;
  const d = 12742 * Math.asin(Math.sqrt(x));
  return Math.max(3, Math.round(d * (d < 60 ? 1.4 : 1.25)));
}

export const nearest = (c: City, n: number) =>
  CITIES.filter((o) => o.slug !== c.slug).map((o) => ({ city: o, km: roadKm(c, o) })).sort((a, b) => a.km - b.km).slice(0, n);

const HUBS = ["delhi", "mumbai", "bengaluru", "hyderabad", "chennai", "kolkata", "pune", "bhubaneswar"];
export const popularRoutes = (c: City) =>
  HUBS.filter((h) => h !== c.slug).map((h) => cityBySlug(h)!).map((o) => ({ city: o, km: roadKm(c, o) })).filter((r) => r.km > 150).slice(0, 6);

export const byState = () => {
  const m = new Map<string, City[]>();
  CITIES.forEach((c) => m.set(c.state, [...(m.get(c.state) || []), c]));
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
};
