export interface Leader {
  slug: string;
  name: string;
  role: string;
  bio: string;
  quote?: string;
  initials: string;
}

export const leaders: Leader[] = [
  {
    slug: "tamirat-zenebe",
    name: "Tamirat L. Zenebe",
    role: "Founder & CEO",
    initials: "TZ",
    bio: "Leads the vision, community mission, and long-term growth direction of Smunicent, with a focus on trusted impact.",
    quote: "Hoping to make a difference is the most profound driving force in human nature.",
  },
  {
    slug: "nebil-seman",
    name: "Nebil K. Seman",
    role: "Co-Founder & CTO",
    initials: "NS",
    bio: "Leads platform architecture, product engineering, technical strategy, and Smunicent's live website and mobile applications.",
  },
  {
    slug: "kassahun-woldemariam",
    name: "Kassahun Z. Woldemariam",
    role: "Co-Founder & CMO",
    initials: "KW",
    bio: "Leads marketing vision, brand strategy, events, and growth with over 20 years of experience.",
  },
];

export function getLeaderBySlug(slug: string): Leader | undefined {
  return leaders.find((l) => l.slug === slug);
}
