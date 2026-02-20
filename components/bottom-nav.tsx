"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Home,
  Wind,
  MessageCircle,
  Users,
  BarChart3,
} from "lucide-react";

const tabs = [
  { href: "/home", icon: Home, label: "home" },
  { href: "/breathe", icon: Wind, label: "breathe" },
  { href: "/coach", icon: MessageCircle, label: "coach" },
  { href: "/brotherhood", icon: Users, label: "crew" },
  { href: "/journey", icon: BarChart3, label: "stats" },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border"
      style={{ background: "var(--color-nav-bg)" }}
    >
      <div className="glass flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {tabs.map((tab) => {
          const active = pathname === tab.href;
          const Icon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center gap-1 py-2 px-3 transition-all duration-200 ${
                active ? "scale-105" : "scale-100"
              }`}
            >
              <Icon
                size={22}
                className={active ? "text-accent" : "text-muted"}
              />
              <span
                className={`text-[10px] font-semibold ${
                  active ? "text-accent" : "text-muted"
                }`}
              >
                {tab.label}
              </span>
              {active && (
                <div className="w-1 h-1 rounded-full bg-accent -mt-0.5" />
              )}
            </Link>
          );
        })}
      </div>
      {/* safe area padding for notched devices */}
      <div
        className="pb-[env(safe-area-inset-bottom)]"
        style={{ background: "var(--color-nav-bg)" }}
      />
    </nav>
  );
}
