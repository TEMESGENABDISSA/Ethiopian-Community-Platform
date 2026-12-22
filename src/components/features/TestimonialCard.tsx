import { Quote } from "lucide-react";
import { useTranslations } from "next-intl";
import { SectionHeading } from "@/components/features/SectionHeading";
import { testimonials } from "@/lib/data/testimonials";
import { cn } from "@/lib/utils";

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const avatarTints = [
  "bg-primary/15 text-primary",
  "bg-gold/20 text-amber-700 dark:text-gold",
  "bg-cultural-red/10 text-cultural-red",
];

export function TestimonialCard({
  quote,
  name,
  index = 0,
}: {
  quote: string;
  name: string;
  index?: number;
}) {
  return (
    <figure className="group flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-raised">
      <div className="flex items-center justify-between">
        <Quote className="h-6 w-6 text-primary/50" aria-hidden="true" />
        <span
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold",
            avatarTints[index % avatarTints.length],
          )}
          aria-hidden="true"
        >
          {initials(name)}
        </span>
      </div>
      <blockquote className="mt-4 flex-1 text-sm leading-6 text-foreground">
        “{quote}”
      </blockquote>
      <figcaption className="mt-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-sm font-semibold text-muted-foreground">
          {name}
        </span>
      </figcaption>
    </figure>
  );
}

export function TestimonialsSection() {
  const t = useTranslations("home");
  const tq = useTranslations("testimonials");
  return (
    <section className="relative overflow-hidden border-y border-border/60 bg-gradient-to-b from-accent/50 to-accent/20">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading
          eyebrow={t("testimonialsEyebrow")}
          title={t("testimonialsTitle")}
          subtitle={t("testimonialsSubtitle")}
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {testimonials.map((item, i) => (
            <TestimonialCard
              key={item.name}
              quote={tq(`q${i + 1}`)}
              name={item.name}
              index={i}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
