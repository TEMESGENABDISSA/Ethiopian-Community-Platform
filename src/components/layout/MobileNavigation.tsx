"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { mainNav, siteConfig } from "@/lib/data/site";
import { buttonVariants } from "@/components/ui/button";

export function MobileNavigation() {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      <Dialog open={open} onOpenChange={setOpen} label="Site navigation">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <span className="text-sm font-semibold text-foreground">
            Menu
          </span>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-foreground hover:bg-accent"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav aria-label="Mobile">
          <ul className="space-y-1 px-4 py-5">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-base font-medium text-foreground transition-colors hover:bg-accent"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="pt-3">
              <Link
                href="/cities"
                onClick={() => setOpen(false)}
                className={buttonVariants({ size: "lg", className: "w-full" })}
              >
                Join Your City
              </Link>
            </li>
          </ul>
          <p className="px-4 pb-5 text-xs text-muted-foreground">
            {siteConfig.tagline}
          </p>
        </nav>
      </Dialog>
    </div>
  );
}
