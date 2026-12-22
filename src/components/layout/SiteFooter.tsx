import { Link } from "@/lib/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/branding/Logo";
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
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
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
    <footer className="border-t border-border bg-card">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1.2fr_1.2fr]">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
              {tCommon("tagline")}
            </p>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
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
            <h3 className="text-sm font-semibold text-foreground">
              {t("contact")}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <a href={siteConfig.phoneHref} className="hover:text-foreground">
                  {siteConfig.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${siteConfig.emails.info}`} className="hover:text-foreground">
                  {siteConfig.emails.info}
                </a>
              </li>
              <li>
                <a href={`mailto:${siteConfig.emails.safety}`} className="hover:text-foreground">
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
        <div className="mt-10 border-t border-border pt-6 text-sm text-muted-foreground">
          © 2026 {siteConfig.legalName}. {t("copyright")}
        </div>
      </div>
    </footer>
  );
}
