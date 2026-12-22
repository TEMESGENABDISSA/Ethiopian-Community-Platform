import { SectionHeading } from "@/components/features/SectionHeading";

export function PageHero({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="border-b border-border/60 bg-gradient-to-b from-accent/60 to-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <SectionHeading title={title} subtitle={subtitle} align="left" />
      </div>
    </section>
  );
}
