"use client";
import Link from "next/link";
import { usePageVisibility } from "@/components/PageVisibility";
import { isPageEnabled } from "@/lib/page-visibility";
import { CalendarDays, Home, ShoppingBag, Shield, Users } from "lucide-react";

export function MobileNav() {
  const flags = usePageVisibility();
  const links = [
    { href: "/", label: "Home", Icon: Home },
    { href: "/schedule", label: "Schedule", Icon: CalendarDays },
    { href: "/roster", label: "Team", Icon: Users },
    { href: "/login", label: "Portal", Icon: Shield },
    { href: "/order", label: "Kit Request", Icon: ShoppingBag }
  ];
  const visibleLinks = links.filter(({ href }) => isPageEnabled(href, flags));

  return (
    <nav className="mobile-bottom-nav" aria-label="Quick mobile navigation" style={{ gridTemplateColumns: `repeat(${visibleLinks.length}, minmax(0, 1fr))` }}>
      {visibleLinks.map(({ href, label, Icon }) => (
        <Link key={href} href={href}>
          <span className="grid place-items-center gap-1">
            <Icon size={19} aria-hidden="true" />
            {label}
          </span>
        </Link>
      ))}
    </nav>
  );
}
