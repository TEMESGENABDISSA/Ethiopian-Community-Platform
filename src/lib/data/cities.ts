export type CityStatus = "active" | "coming-soon";

export type Region =
  | "North America"
  | "Europe"
  | "Middle East"
  | "Africa"
  | "Asia-Pacific"
  | "Latin America"
  | "Global";

export interface City {
  name: string;
  country: string;
  region: Region;
  status: CityStatus;
  members?: number;
  slug: string;
}

export const regions: Region[] = [
  "North America",
  "Europe",
  "Middle East",
  "Africa",
  "Asia-Pacific",
  "Latin America",
  "Global",
];

export const cities: City[] = [
  // North America
  { name: "Dallas", country: "United States", region: "North America", status: "active", members: 200, slug: "dallas" },
  { name: "DMV", country: "United States", region: "North America", status: "active", members: 300, slug: "dmv" },
  { name: "Seattle", country: "United States", region: "North America", status: "active", members: 100, slug: "seattle" },
  { name: "Los Angeles", country: "United States", region: "North America", status: "active", members: 60, slug: "los-angeles" },
  { name: "Minneapolis", country: "United States", region: "North America", status: "active", members: 50, slug: "minneapolis" },
  { name: "Toronto", country: "Canada", region: "North America", status: "active", members: 3, slug: "toronto" },
  { name: "Calgary", country: "Canada", region: "North America", status: "active", members: 3, slug: "calgary" },
  { name: "Atlanta", country: "United States", region: "North America", status: "active", members: 3, slug: "atlanta" },
  { name: "Boston", country: "United States", region: "North America", status: "coming-soon", slug: "boston" },
  { name: "Edmonton", country: "Canada", region: "North America", status: "coming-soon", slug: "edmonton" },
  { name: "Ottawa", country: "Canada", region: "North America", status: "coming-soon", slug: "ottawa" },
  { name: "Winnipeg", country: "Canada", region: "North America", status: "coming-soon", slug: "winnipeg" },
  { name: "Vancouver", country: "Canada", region: "North America", status: "coming-soon", slug: "vancouver" },
  // Europe
  { name: "Berlin", country: "Germany", region: "Europe", status: "active", members: 80, slug: "berlin" },
  { name: "London", country: "United Kingdom", region: "Europe", status: "active", members: 120, slug: "london" },
  { name: "Stockholm", country: "Sweden", region: "Europe", status: "active", members: 40, slug: "stockholm" },
  { name: "Rome", country: "Italy", region: "Europe", status: "active", members: 60, slug: "rome" },
  { name: "Paris", country: "France", region: "Europe", status: "active", members: 90, slug: "paris" },
  { name: "Frankfurt", country: "Germany", region: "Europe", status: "coming-soon", slug: "frankfurt" },
  { name: "Milan", country: "Italy", region: "Europe", status: "coming-soon", slug: "milan" },
  // Middle East
  { name: "Riyadh", country: "Saudi Arabia", region: "Middle East", status: "active", members: 600, slug: "riyadh" },
  { name: "Jeddah", country: "Saudi Arabia", region: "Middle East", status: "active", members: 400, slug: "jeddah" },
  { name: "Mecca", country: "Saudi Arabia", region: "Middle East", status: "active", members: 60, slug: "mecca" },
  { name: "Medina", country: "Saudi Arabia", region: "Middle East", status: "active", members: 60, slug: "medina" },
  { name: "Dammam", country: "Saudi Arabia", region: "Middle East", status: "active", members: 80, slug: "dammam" },
  { name: "Dubai", country: "United Arab Emirates", region: "Middle East", status: "active", members: 280, slug: "dubai" },
  { name: "Abu Dhabi", country: "United Arab Emirates", region: "Middle East", status: "active", members: 150, slug: "abu-dhabi" },
  { name: "Sharjah", country: "United Arab Emirates", region: "Middle East", status: "active", members: 140, slug: "sharjah" },
  { name: "Ajman", country: "United Arab Emirates", region: "Middle East", status: "active", members: 75, slug: "ajman" },
  { name: "Al Ain", country: "United Arab Emirates", region: "Middle East", status: "active", members: 70, slug: "al-ain" },
  { name: "Doha", country: "Qatar", region: "Middle East", status: "active", members: 3, slug: "doha" },
  { name: "Tel Aviv", country: "Israel", region: "Middle East", status: "active", members: 3, slug: "tel-aviv" },
  { name: "Jerusalem", country: "Israel", region: "Middle East", status: "active", members: 3, slug: "jerusalem" },
  // Africa
  { name: "Johannesburg", country: "South Africa", region: "Africa", status: "active", members: 370, slug: "johannesburg" },
  { name: "Pretoria", country: "South Africa", region: "Africa", status: "active", members: 140, slug: "pretoria" },
  { name: "Cape Town", country: "South Africa", region: "Africa", status: "active", members: 100, slug: "cape-town" },
  { name: "Durban", country: "South Africa", region: "Africa", status: "active", members: 170, slug: "durban" },
  { name: "Addis Ababa", country: "Ethiopia", region: "Africa", status: "active", members: 3, slug: "addis-ababa" },
  { name: "Gqeberha", country: "South Africa", region: "Africa", status: "coming-soon", slug: "gqeberha" },
  // Asia-Pacific
  { name: "Guangzhou", country: "China", region: "Asia-Pacific", status: "active", members: 3, slug: "guangzhou" },
  { name: "Bangkok", country: "Thailand", region: "Asia-Pacific", status: "active", members: 3, slug: "bangkok" },
  { name: "Sydney", country: "Australia", region: "Asia-Pacific", status: "active", members: 3, slug: "sydney" },
  { name: "Beijing", country: "China", region: "Asia-Pacific", status: "active", members: 3, slug: "beijing" },
  // Global
  { name: "Global Community", country: "Global community", region: "Global", status: "active", members: 370, slug: "global-community" },
];

export const featuredCitySlugs = [
  "riyadh",
  "jeddah",
  "johannesburg",
  "dmv",
  "london",
  "edmonton",
  "ottawa",
  "winnipeg",
  "vancouver",
  "frankfurt",
];

export function getCityBySlug(slug: string): City | undefined {
  return cities.find((c) => c.slug === slug);
}

export function waitlistHref(city: City): string {
  return `/waitlist?city=${encodeURIComponent(city.name)}&country=${encodeURIComponent(city.country)}`;
}

export function joinHref(city: City): string {
  // The reference site links active cities to WhatsApp groups / the app.
  // Those targets are not public; route interest through the waitlist until wired.
  return waitlistHref(city);
}
