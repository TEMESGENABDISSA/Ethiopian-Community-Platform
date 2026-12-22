import { Link } from "@/lib/i18n/navigation";
import { getTranslations } from "next-intl/server";
import {
  Building2,
  CalendarDays,
  ClipboardList,
  Flag,
  LayoutDashboard,
  Megaphone,
  ScrollText,
  Settings,
  ShieldCheck,
  BookOpen,
  Users,
  Briefcase,
} from "lucide-react";

const ITEMS = [
  { key: "overview", href: "/admin", icon: LayoutDashboard },
  { key: "users", href: "/admin/users", icon: Users },
  { key: "reports", href: "/moderation", icon: Flag },
  { key: "businesses", href: "/admin/businesses", icon: Building2 },
  { key: "jobs", href: "/admin/jobs", icon: Briefcase },
  { key: "events", href: "/admin/events", icon: CalendarDays },
  { key: "promotions", href: "/admin/promotions", icon: Megaphone },
  { key: "communities", href: "/admin/communities", icon: ClipboardList },
  { key: "culture", href: "/admin/culture", icon: BookOpen },
  { key: "roles", href: "/admin/roles", icon: ShieldCheck },
  { key: "audit", href: "/admin/audit", icon: ScrollText },
  { key: "settings", href: "/admin/settings", icon: Settings },
];

export async function AdminShell({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("admin.nav");
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row">
      <aside className="lg:w-56 lg:shrink-0">
        <nav aria-label="Admin">
          <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {ITEMS.map((item) => (
              <li key={item.key} className="shrink-0">
                <Link
                  href={item.href}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <item.icon className="h-4 w-4" />
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
