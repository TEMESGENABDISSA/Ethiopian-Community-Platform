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
  { label: "Home", href: "/" },
  { label: "Cities", href: "/cities" },
  { label: "About", href: "/about" },
  { label: "Guidelines", href: "/community-guidelines" },
  { label: "Waitlist", href: "/waitlist" },
  { label: "Contact", href: "/contact" },
] as const;

export const footerNav = {
  navigate: mainNav,
  safetyLegal: [
    { label: "Community Guidelines", href: "/community-guidelines" },
    { label: "Safety & Reporting", href: "/safety" },
    { label: "Child Safety Standards", href: "/child-safety" },
    { label: "WhatsApp Notice", href: "/whatsapp-notice" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Delete Account", href: "/delete-account" },
    { label: "Terms of Use", href: "/terms" },
  ],
};
