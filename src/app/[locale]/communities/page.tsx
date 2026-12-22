import type { Metadata } from "next";
import { getTranslations, getLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { PageHero } from "@/components/features/PageHero";
import { JoinButton } from "@/components/features/community/JoinButton";
import { Pagination } from "@/components/features/community/Pagination";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getCommunities, PAGE_SIZE } from "@/lib/community/queries";
import { pickI18n, type I18n } from "@/lib/community/i18n";
import { createClient } from "@/lib/supabase/server";
import { Users } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("communities") };
}

type SearchParams = Promise<{
  q?: string;
  city?: string;
  type?: string;
  page?: string;
}>;

async function CommunitiesBody({ searchParams }: { searchParams: SearchParams }) {
  const t = await getTranslations("communities");
  const locale = await getLocale();
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const supabase = await createClient();
  const { data: cities } = await supabase
    .from("cities")
    .select("slug, name_i18n")
    .eq("status", "active")
    .order("sort_order");

  const { items, total } = await getCommunities({
    q: sp.q,
    citySlug: sp.city,
    type: sp.type,
    page,
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const joinedIds = new Set<string>();
  if (user && items.length) {
    const { data: memberships } = await supabase
      .from("community_memberships")
      .select("community_id")
      .eq("user_id", user.id)
      .eq("status", "active")
      .in("community_id", items.map((c) => c.id));
    for (const m of memberships ?? []) joinedIds.add(m.community_id as string);
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <form
        method="get"
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="q" className="mb-1 block text-sm font-medium text-foreground">
            {t("search")}
          </label>
          <Input
            id="q"
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder={t("searchPlaceholder")}
          />
        </div>
        <div>
          <label htmlFor="city" className="mb-1 block text-sm font-medium text-foreground">
            {t("allCities")}
          </label>
          <Select id="city" name="city" defaultValue={sp.city ?? ""}>
            <option value="">{t("allCities")}</option>
            {(cities ?? []).map((c) => (
              <option key={c.slug as string} value={c.slug as string}>
                {pickI18n(c.name_i18n as I18n, locale)}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="type" className="mb-1 block text-sm font-medium text-foreground">
            {t("allTypes")}
          </label>
          <Select id="type" name="type" defaultValue={sp.type ?? ""}>
            <option value="">{t("allTypes")}</option>
            {(["city", "topic", "business"] as const).map((ty) => (
              <option key={ty} value={ty}>
                {t(`type.${ty}`)}
              </option>
            ))}
          </Select>
        </div>
        <Button type="submit">{t("search")}</Button>
      </form>

      {items.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((c) => (
            <CommunityCard
              key={c.id}
              community={c}
              initialJoined={joinedIds.has(c.id)}
            />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        total={total}
        pageSize={PAGE_SIZE}
        basePath="/communities"
        params={{ q: sp.q, city: sp.city, type: sp.type }}
      />
    </section>
  );
}

function CommunityCard({
  community: c,
  initialJoined,
}: {
  community: Awaited<ReturnType<typeof getCommunities>>["items"][number];
  initialJoined: boolean;
}) {
  const t = useTranslations("communities");
  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <Badge variant="secondary">{t(`type.${c.type}`)}</Badge>
          <h3 className="mt-2 text-base font-semibold text-foreground">{c.name}</h3>
          <p className="text-xs text-muted-foreground">{c.cityName}</p>
        </div>
      </div>
      {c.description && (
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
          {c.description}
        </p>
      )}
      <div className="mt-auto flex items-center justify-between pt-4">
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <Users className="h-3.5 w-3.5" />
          {c.memberCount === 1
            ? t("member", { count: c.memberCount })
            : t("members", { count: c.memberCount })}
        </span>
        <JoinButton communityId={c.id} initialJoined={initialJoined} />
      </div>
    </Card>
  );
}

export default async function CommunitiesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const t = await getTranslations("communities");
  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <Suspense
        fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
      >
        <CommunitiesBody searchParams={searchParams} />
      </Suspense>
    </>
  );
}
