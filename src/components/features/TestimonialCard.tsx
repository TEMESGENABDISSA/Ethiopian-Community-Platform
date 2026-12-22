import { Quote } from "lucide-react";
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
    <figure className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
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
  return (
    <section className="border-y border-border/60 bg-accent/40">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading
          eyebrow="Testimonials"
          title="Feedback from members."
          subtitle="Trusted local connection, practical support, and community that feels familiar wherever people live."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {testimonials.map((t) => (
            <TestimonialCard key={t.name} quote={t.quote} name={t.name} />
          ))}
        </div>
      </div>
    </section>
  );
}
