import { Link } from "@/lib/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/branding/Logo";
import { EthiopianPattern } from "@/components/features/EthiopianPattern";
import { footerNav, siteConfig } from "@/lib/data/site";

async function FooterColumn({
  title,
  links,
  namespace,
}: {
  title: string;
  links: readonly { key: string; href: string }[];
  namespace: "nav" | "footer";
}) {
  const t = await getTranslations(namespace);
  return (
    <div>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-emerald-100/70 transition-colors hover:text-gold"
            >
              {t(link.key)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const tCommon = await getTranslations("common");
  return (
    <footer className="relative overflow-hidden bg-[#0b2417] text-emerald-50">
      <EthiopianPattern className="text-gold" opacity={0.07} />
      <div className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1.2fr_1.2fr]">
          <div>
            <Logo onDark />
            <p className="mt-3 max-w-xs text-sm leading-6 text-emerald-100/70">
              {tCommon("tagline")}
            </p>
            <p className="mt-4 text-sm leading-6 text-emerald-100/70">
              {siteConfig.description}
            </p>
          </div>
          <FooterColumn
            title={t("navigate")}
            links={footerNav.navigate}
            namespace="nav"
          />
          <FooterColumn
            title={t("safetyLegal")}
            links={footerNav.safetyLegal}
            namespace="footer"
          />
          <div>
            <h3 className="text-sm font-semibold text-white">{t("contact")}</h3>
            <ul className="mt-3 space-y-2 text-sm text-emerald-100/70">
              <li>
                <a href={siteConfig.phoneHref} className="transition-colors hover:text-gold">
                  {siteConfig.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${siteConfig.emails.info}`} className="transition-colors hover:text-gold">
                  {siteConfig.emails.info}
                </a>
              </li>
              <li>
                <a href={`mailto:${siteConfig.emails.safety}`} className="transition-colors hover:text-gold">
                  {siteConfig.emails.safety}
                </a>
              </li>
              <li className="pt-1 leading-6">
                {siteConfig.address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-white/10 pt-6 text-sm text-emerald-100/60">
          © 2026 {siteConfig.legalName}. {t("copyright")}
        </div>
      </div>
    </footer>
  );
}
