import { Apple, Play } from "lucide-react";
import { siteConfig } from "@/lib/data/site";

export function AppDownloadSection() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-[#0F1F36] via-[#123FD8] to-[#2563EB] px-6 py-12 text-center text-white sm:px-12">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Your Community, Connected
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-blue-100">
          The Smunicent app brings posts, comments, city chat, profiles, and
          alerts together. Personal accounts connect and participate locally;
          Business Profiles establish a local presence and share relevant
          information. Smunicent is available on the App Store and Google
          Play.
        </p>
        <ul className="mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm font-medium text-blue-100">
          <li>Connect — Posts and city chat</li>
          <li>Discover — People and businesses</li>
          <li>Stay informed — Announcements and alerts</li>
        </ul>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={siteConfig.appStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#123FD8] transition-transform hover:-translate-y-px"
          >
            <Apple className="h-5 w-5" aria-hidden="true" />
            Download for iPhone
            <span className="block text-xs font-medium text-slate-500">
              Available on the App Store
            </span>
          </a>
          <a
            href={siteConfig.playStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#123FD8] transition-transform hover:-translate-y-px"
          >
            <Play className="h-5 w-5" aria-hidden="true" />
            Download for Android
            <span className="block text-xs font-medium text-slate-500">
              Available on Google Play
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
