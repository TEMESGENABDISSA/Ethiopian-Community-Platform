import Link from "next/link";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { CityArtwork } from "@/components/features/CityArtwork";

function PhonePreview({ className }: { className?: string }) {
  return (
    <div
      className={`w-40 rounded-[1.75rem] border border-white/60 bg-white/95 p-3 shadow-[0_18px_40px_rgba(13,30,59,0.18)] backdrop-blur sm:w-48 ${className ?? ""}`}
    >
      <div className="space-y-2">
        <div className="h-2.5 w-2/3 rounded-full bg-slate-200" />
        <div className="h-2 w-full rounded-full bg-slate-100" />
        <div className="h-2 w-5/6 rounded-full bg-slate-100" />
        <div className="flex items-center gap-2 pt-1">
          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[#5EC8F8] to-[#123FD8]" />
          <div className="flex-1 space-y-1.5">
            <div className="h-2 w-3/4 rounded-full bg-slate-200" />
            <div className="h-1.5 w-1/2 rounded-full bg-slate-100" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[#5EC8F8] to-[#123FD8]" />
          <div className="flex-1 space-y-1.5">
            <div className="h-2 w-2/3 rounded-full bg-slate-200" />
            <div className="h-1.5 w-2/5 rounded-full bg-slate-100" />
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroVisual() {
  return (
    <div
      className="relative mx-auto hidden min-h-[420px] w-full max-w-md items-center justify-center sm:flex lg:max-w-none"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(94,200,248,0.25),transparent_60%),radial-gradient(circle_at_75%_70%,rgba(37,99,235,0.18),transparent_60%)]" />
      <div className="relative rotate-[-6deg] opacity-90">
        <PhonePreview />
      </div>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <CityArtwork
          name="Smunicent"
          className="h-44 w-44 rounded-[2rem] border border-white/60 shadow-[0_20px_44px_rgba(13,30,59,0.2)]"
        />
      </div>
      <div className="relative rotate-[6deg] opacity-90">
        <PhonePreview />
      </div>
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-24">
        <div className="text-center lg:text-left">
          <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-foreground sm:text-6xl">
            Your Digital Homeland
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8 lg:mx-0">
            A city-based Habesha community platform. Share posts, join city
            conversations, discover people and businesses, and help one another.
          </p>
          <div className="mt-8 flex justify-center lg:justify-start">
            <Link
              href="/cities"
              className="group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#5EC8F8_0%,#2563EB_55%,#123FD8_100%)] px-7 py-3.5 text-base font-bold text-white shadow-[0_14px_30px_rgba(37,99,235,0.28)] transition-all duration-200 hover:-translate-y-px hover:shadow-[0_18px_38px_rgba(37,99,235,0.34)]"
            >
              Join Your City Community
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
        <HeroVisual />
      </div>

      <div className="border-t border-border/60 bg-card/80">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-5 sm:px-6">
          <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-left text-sm leading-6 text-muted-foreground sm:text-base">
            One community. Many cities. Find your city. Connect locally. Grow
            together.
          </p>
        </div>
      </div>
    </section>
  );
}
