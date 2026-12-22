export const siteConfig = {
  name: "Smunicent",
  tagline: "Your Digital Homeland",
  description:
    "Smunicent helps the Habesha diaspora connect locally, find support, and build community through city-based spaces supported by clear guidelines.",
  legalName: "Smunicent LLC",
  phone: "+1 (469) 841-4153",
  phoneHref: "tel:+14698414153",
  emails: {
    info: "info@smunicent.com",
    privacy: "privacy@smunicent.com",
    safety: "safety@smunicent.com",
  },
  address: [
    "11143 E Lake Highlands Cir, #239",
    "Dallas, TX 75218",
    "USA",
  ],
  appStoreUrl:
    "https://apps.apple.com/us/app/smunicent/id6842685228",
  playStoreUrl:
    "https://play.google.com/store/apps/details?id=com.smunicent.app",
};

export const mainNav = [
  { key: "home", href: "/" },
  { key: "cities", href: "/cities" },
  { key: "communities", href: "/communities" },
  { key: "culture", href: "/culture" },
  { key: "events", href: "/events" },
  { key: "businesses", href: "/businesses" },
  { key: "promotions", href: "/promotions" },
  { key: "about", href: "/about" },
  { key: "guidelines", href: "/community-guidelines" },
  { key: "waitlist", href: "/waitlist" },
  { key: "contact", href: "/contact" },
] as const;

export const footerNav = {
  navigate: mainNav,
  safetyLegal: [
    { key: "guidelines", href: "/community-guidelines" },
    { key: "safety", href: "/safety" },
    { key: "childSafety", href: "/child-safety" },
    { key: "whatsappNotice", href: "/whatsapp-notice" },
    { key: "privacy", href: "/privacy" },
    { key: "deleteAccount", href: "/delete-account" },
    { key: "terms", href: "/terms" },
  ],
} as const;
