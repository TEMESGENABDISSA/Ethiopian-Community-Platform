import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { JoinButton } from "@/components/features/community/JoinButton";
import { PostComposer } from "@/components/features/community/PostComposer";
import { PostCard } from "@/components/features/community/PostCard";
import { Pagination } from "@/components/features/community/Pagination";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  getCommunity,
  getCommunityPosts,
  PAGE_SIZE,
} from "@/lib/community/queries";
import { POST_CATEGORIES } from "@/lib/community/types";
import { getUser } from "@/lib/auth";
import { Users } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const community = await getCommunity(id);
  return { title: community?.name ?? "Community" };
}

type SearchParams = Promise<{ type?: string; q?: string; page?: string }>;

async function CommunityBody({
  id,
  searchParams,
}: {
  id: string;
  searchParams: SearchParams;
}) {
  const t = await getTranslations("communities");
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const community = await getCommunity(id);
  if (!community) notFound();

  const [{ items, total }, user] = await Promise.all([
    getCommunityPosts(id, { type: sp.type, q: sp.q, page }),
    getUser(),
  ]);
  const isMember = Boolean(community.membership);

  return (
    <>
      <section className="border-b border-border bg-card/50">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-start justify-between gap-4 px-4 py-8 sm:px-6">
          <div>
            <Badge variant="secondary">{t(`type.${community.type}`)}</Badge>
            <h1 className="mt-2 text-2xl font-bold text-foreground">
              {community.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {community.cityName}
            </p>
            {community.description && (
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                {community.description}
              </p>
            )}
            <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              {community.memberCount === 1
                ? t("member", { count: community.memberCount })
                : t("members", { count: community.memberCount })}
            </p>
          </div>
          <JoinButton
            communityId={community.id}
            initialJoined={isMember}
          />
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_320px]">
        <div>
          <form
            method="get"
            className="flex flex-col gap-3 sm:flex-row"
          >
            <Input
              name="q"
              defaultValue={sp.q ?? ""}
              placeholder={t("searchPosts")}
              aria-label={t("searchPosts")}
              className="sm:max-w-xs"
            />
            <Select
              name="type"
              defaultValue={sp.type ?? ""}
              aria-label={t("filterAll")}
              className="sm:max-w-[200px]"
            >
              <option value="">{t("filterAll")}</option>
              {POST_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t(`postTypeLabel.${c}`)}
                </option>
              ))}
            </Select>
            <Button type="submit" variant="outline">
              {t("search")}
            </Button>
          </form>

          {items.length === 0 ? (
            <p className="mt-8 text-sm text-muted-foreground">{t("empty")}</p>
          ) : (
            <div className="mt-6 space-y-4">
              {items.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}

          <Pagination
            page={page}
            total={total}
            pageSize={PAGE_SIZE}
            basePath={`/communities/${id}`}
            params={{ type: sp.type, q: sp.q }}
          />
        </div>

        <aside>
          <PostComposer
            communityId={id}
            canPost={isMember}
            isAuthenticated={Boolean(user)}
          />
        </aside>
      </section>
    </>
  );
}

export default async function CommunityPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
    >
      <CommunityBody id={id} searchParams={searchParams} />
    </Suspense>
  );
}
