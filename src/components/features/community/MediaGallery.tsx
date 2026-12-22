import type { PostMedia } from "@/lib/community/queries";

export function MediaGallery({ media }: { media: PostMedia[] }) {
  if (media.length === 0) return null;
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      {media.map((m) =>
        m.kind === "video" ? (
          <video
            key={m.id}
            src={m.url}
            controls
            preload="metadata"
            className="w-full rounded-xl border border-border bg-black/5"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={m.id}
            src={m.url}
            alt=""
            loading="lazy"
            className="w-full rounded-xl border border-border object-cover"
          />
        ),
      )}
    </div>
  );
}
