export interface StoreSettings {
  brandName: string;
  legalName: string;
  tagline: string;
  phonePrimary: string;
  phoneSecondary: string;
  whatsappNumber: string;
  email: string;
  hours: string;
  address: string;
  shortAddress: string;
  mapUrl: string;
  mapEmbedUrl: string;
  gst: string;
  freeShippingThreshold: number;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
}

export const mapsSearchUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const mapsEmbedUrl = (query: string) =>
  `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`;

export const STORE_INFO: StoreSettings = {
  brandName: "JINRAAJ ACCESSORIES",
  legalName: "Jain Sons Enterprises",
  tagline: "2-Wheeler Accessories & EV Parts — Retail & Wholesale",
  phonePrimary: "+91 93323 75667",
  phoneSecondary: "+91 93323 31557",
  whatsappNumber: "919332375667",
  email: "jainsonsenterpriseschas@gmail.com",
  hours: "Mon – Sat: 9:00 AM – 7:00 PM · Sun: By Appointment",
  address: "Jain Sons Enterprises, Chas, Bokaro Steel City, Jharkhand — Pan-India Dispatch",
  shortAddress: "Chas, Bokaro Steel City, Jharkhand",
  mapUrl: mapsSearchUrl("Jain Sons Enterprises, Chas, Bokaro Steel City, Jharkhand"),
  mapEmbedUrl: mapsEmbedUrl("Jain Sons Enterprises, Chas, Bokaro Steel City, Jharkhand"),
  gst: "",
  freeShippingThreshold: 2999,
  seoTitle: "JINRAAJ ACCESSORIES | 2-Wheeler Accessories, Helmets & EV Parts",
  seoDescription:
    "Shop ISI-certified helmets, 2-wheeler accessories and EV scooter spare parts from JINRAAJ ACCESSORIES (Jain Sons Enterprises). Retail & wholesale with WhatsApp ordering.",
  seoKeywords: ["2 wheeler accessories", "EV scooter parts", "ISI helmets", "helmet wholesale", "JinRaaj"],
};

export interface CategoryInfo {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  image: string;
  countLabel: string;
  showInNavbar?: boolean;
  productCount?: number;
  subcategories?: SubcategoryInfo[];
}

export interface SubcategoryInfo {
  slug: string;
  name: string;
  productCount: number;
}

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: "ev-parts",
    name: "EV 2-Wheeler Parts",
    shortName: "EV Parts",
    description:
      "Chargers, BLDC controllers, throttles, DC-DC converters, brake pads & spares for Ola, Ather, TVS iQube, Chetak & Hero Vida.",
    image:
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80",
    countLabel: "90+ EV Parts",
  },
  {
    slug: "helmets",
    name: "Motorcycle Helmets",
    shortName: "Helmets",
    description:
      "ISI, DOT & ECE 22.06 certified full-face, modular flip-up, open-face & carbon fiber helmets from O2, 3 ACES, KYT, LS2, Axor, Studds & Steelbird.",
    image:
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80",
    countLabel: "120+ Models",
  },
  {
    slug: "riding-gear",
    name: "Riding Jackets & Gear",
    shortName: "Riding Gear",
    description:
      "CE Level 2 armored all-weather, mesh & winter riding jackets, riding pants, and protective base layers built for Indian highways.",
    image:
      "https://images.unsplash.com/photo-1558981359-219d6364c9c8?auto=format&fit=crop&w=900&q=80",
    countLabel: "85+ Styles",
  },
  {
    slug: "gloves",
    name: "Riding Gloves",
    shortName: "Gloves",
    description:
      "Knuckle-armored street gloves under ₹2,000, waterproof winter touring gloves, and full-gauntlet carbon track gloves.",
    image:
      "https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=900&q=80",
    countLabel: "60+ Pairs",
  },
  {
    slug: "boots",
    name: "Riding Boots",
    shortName: "Boots",
    description:
      "Ankle-armored city riding sneakers, waterproof touring boots, and tall ADV & race boots with reinforced toe sliders.",
    image:
      "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=900&q=80",
    countLabel: "35+ Models",
  },
  {
    slug: "gps-intercoms",
    name: "GPS, CarPlay & Intercoms",
    shortName: "GPS & Tech",
    description:
      "IP67 waterproof wireless Apple CarPlay & Android Auto navigation screens, TPMS kits, and Sena Mesh helmet intercoms.",
    image:
      "https://images.unsplash.com/photo-1558980664-769d59546b3d?auto=format&fit=crop&w=900&q=80",
    countLabel: "25+ Systems",
  },
  {
    slug: "fog-lights",
    name: "Fog Lights & Electricals",
    shortName: "Fog Lights",
    description:
      "High-lumen dual-beam auxiliary LED fog lamps, plug-and-play wiring harnesses, and smart hazard flasher modules.",
    image:
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80",
    countLabel: "40+ Kits",
  },
  {
    slug: "luggage",
    name: "Luggage & Top Boxes",
    shortName: "Luggage",
    description:
      "Aircraft-grade aluminium top boxes, quick-release panniers, magnetic tank bags, and waterproof expedition tail bags.",
    image:
      "https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=900&q=80",
    countLabel: "50+ Bags",
  },
  {
    slug: "accessories",
    name: "Parts, Mirrors & Care",
    shortName: "Accessories",
    description:
      "CNC adventure mirrors, photochromic visor shields, cooling skull caps, waterproof socks, and Motul chain maintenance kits.",
    image:
      "https://images.unsplash.com/photo-1580310614729-ccd69652491d?auto=format&fit=crop&w=900&q=80",
    countLabel: "150+ Items",
  },
];

export interface BikeBrand {
  slug: string;
  name: string;
  segment: string;
  popularModels: string;
}

export const BIKE_BRANDS: BikeBrand[] = [
  { slug: "ola-electric", name: "Ola Electric", segment: "EV Scooter", popularModels: "S1 Pro, S1 Air, S1 X+" },
  { slug: "ather", name: "Ather Energy", segment: "EV Scooter", popularModels: "450X, 450 Apex, Rizta" },
  { slug: "tvs-iqube", name: "TVS iQube", segment: "EV Scooter", popularModels: "iQube, iQube S, iQube ST" },
  { slug: "bajaj-chetak", name: "Bajaj Chetak", segment: "EV Scooter", popularModels: "Chetak 2903, 3201, Premium" },
  { slug: "hero-vida", name: "Hero Vida", segment: "EV Scooter", popularModels: "Vida V1 Pro, V2 Plus" },
  { slug: "royal-enfield", name: "Royal Enfield", segment: "Cruiser & ADV", popularModels: "Himalayan 450, Interceptor 650, Classic 350" },
  { slug: "ktm", name: "KTM", segment: "Street & ADV", popularModels: "Duke 390, RC 390, 390 Adventure" },
  { slug: "bmw", name: "BMW Motorrad", segment: "Superbike & ADV", popularModels: "G 310 GS, R 1300 GS, S 1000 RR" },
  { slug: "triumph", name: "Triumph", segment: "Modern Classic & ADV", popularModels: "Speed 400, Scrambler 400X, Tiger 900" },
  { slug: "bajaj", name: "Bajaj", segment: "Street & Touring", popularModels: "Dominar 400, Pulsar NS400Z" },
  { slug: "yamaha", name: "Yamaha", segment: "Sport & Street", popularModels: "R15 V4, MT-15, R3" },
  { slug: "kawasaki", name: "Kawasaki", segment: "Supersport & ADV", popularModels: "Ninja 300, Z900, Versys 650" },
  { slug: "honda", name: "Honda", segment: "Touring & Street", popularModels: "CB350RS, NX500, Africa Twin" },
  { slug: "suzuki", name: "Suzuki", segment: "Sport & ADV", popularModels: "V-Strom SX, Gixxer SF 250, Hayabusa" },
  { slug: "ducati", name: "Ducati", segment: "Superbike & ADV", popularModels: "Panigale V4, Multistrada V4, Monster" },
  { slug: "harley", name: "Harley-Davidson", segment: "Cruiser", popularModels: "X440, Nightster, Pan America" },
  { slug: "tvs", name: "TVS", segment: "Race & Street", popularModels: "Apache RR 310, RTR 310" },
  { slug: "hero", name: "Hero", segment: "ADV & Commuter", popularModels: "XPulse 200 4V, Mavrick 440" },
  { slug: "jawa", name: "Jawa", segment: "Classic", popularModels: "42 Bobber, Perak, 350" },
  { slug: "yezdi", name: "Yezdi", segment: "Scrambler & ADV", popularModels: "Adventure, Scrambler, Roadster" },
  { slug: "benelli", name: "Benelli", segment: "Touring", popularModels: "TRK 502X, Imperiale 400" },
];

export interface BrandPartner {
  name: string;
  tier: "Authorised Wholesale" | "Premium Retail";
  specialty: string;
}

export const BRAND_PARTNERS: BrandPartner[] = [
  { name: "O2", tier: "Authorised Wholesale", specialty: "Modular & Dual-Visor Helmets" },
  { name: "3 ACES", tier: "Authorised Wholesale", specialty: "ISI Edge-Etched Full-Face" },
  { name: "ASHO", tier: "Authorised Wholesale", specialty: "Open-Face & Urban Helmets" },
  { name: "KAISER", tier: "Authorised Wholesale", specialty: "Value Performance Helmets" },
  { name: "STUDDS", tier: "Authorised Wholesale", specialty: "India's #1 ISI Helmets" },
  { name: "STEELBIRD", tier: "Authorised Wholesale", specialty: "Air & SBA Series Helmets" },
  { name: "4U SUPREME", tier: "Authorised Wholesale", specialty: "Dealer Bulk Helmet Lines" },
  { name: "AMPLE", tier: "Authorised Wholesale", specialty: "Everyday Commuter Helmets" },
  { name: "KYT", tier: "Premium Retail", specialty: "MotoGP Carbon Race Helmets" },
  { name: "LS2", tier: "Premium Retail", specialty: "ECE 22.06 Helmets & Jackets" },
  { name: "AXOR", tier: "Premium Retail", specialty: "Apex & Street Helmets" },
  { name: "MT HELMETS", tier: "Premium Retail", specialty: "Spanish ECE Certified Shells" },
  { name: "SENA", tier: "Premium Retail", specialty: "Mesh Intercom Systems" },
  { name: "SOLACE", tier: "Premium Retail", specialty: "Riding Boots & Jackets" },
  { name: "SIMTAC", tier: "Premium Retail", specialty: "CarPlay GPS & Flashers" },
  { name: "BISON PROGEAR", tier: "Premium Retail", specialty: "CE Level 2 Riding Jackets" },
  { name: "KOLGA BROS", tier: "Premium Retail", specialty: "CNC Adventure Mirrors" },
  { name: "MOTO ARCH", tier: "Premium Retail", specialty: "Touring Luggage & Essentials" },
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPrice(amount: number): string {
  return amount > 0 ? formatINR(amount) : "Price on request";
}

export function getWhatsAppUrl(message: string, whatsappNumber: string = STORE_INFO.whatsappNumber): string {
  const phone = whatsappNumber.replace(/\D/g, "");
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
}

export interface OrderLine {
  name: string;
  quantity: number;
  color?: string;
  size?: string;
  wholesale?: boolean;
}

const isMeaningfulVariant = (v?: string) =>
  !!v && !["standard", "default", "universal fit", "one size"].includes(v.trim().toLowerCase());

export function buildWhatsAppOrderMessage(lines: OrderLine[], brandName: string): string {
  const totalQty = lines.reduce((sum, l) => sum + l.quantity, 0);
  const items = lines.map((l, i) => {
    const details = [
      isMeaningfulVariant(l.color) ? `Colour: ${l.color}` : null,
      isMeaningfulVariant(l.size) ? `Size: ${l.size}` : null,
      `Qty: ${l.quantity}`,
      l.wholesale ? "Wholesale" : null,
    ]
      .filter(Boolean)
      .join(" | ");
    return `${i + 1}. *${l.name}*\n   ${details}`;
  });
  return [
    `Hi ${brandName}, I would like to order:`,
    "",
    items.join("\n\n"),
    "",
    `Total quantity: ${totalQty}`,
    "Please confirm availability and price.",
  ].join("\n");
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
