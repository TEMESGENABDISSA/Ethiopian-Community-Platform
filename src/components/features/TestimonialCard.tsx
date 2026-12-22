import { Quote } from "lucide-react";
import { useTranslations } from "next-intl";
import { SectionHeading } from "@/components/features/SectionHeading";
import { testimonials } from "@/lib/data/testimonials";

export function TestimonialCard({
  quote,
  name,
}: {
  quote: string;
  name: string;
}) {
  return (
    <figure className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card">
      <Quote className="h-6 w-6 text-primary/60" aria-hidden="true" />
      <blockquote className="mt-3 flex-1 text-sm leading-6 text-foreground">
        “{quote}”
      </blockquote>
      <figcaption className="mt-4 text-sm font-semibold text-muted-foreground">
        {name}
      </figcaption>
    </figure>
  );
}

export function TestimonialsSection() {
  const t = useTranslations("home");
  const tq = useTranslations("testimonials");
  return (
    <section className="border-y border-border/60 bg-accent/40">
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
            />
          ))}
        </div>
      </div>
    </section>
  );
}
