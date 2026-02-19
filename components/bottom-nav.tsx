"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Home,
  Music,
  MessageCircle,
  Users,
  TrendingUp,
} from "lucide-react";

const tabs = [
  { href: "/home", icon: Home, label: "home" },
  { href: "/music", icon: Music, label: "music" },
  { href: "/coach", icon: MessageCircle, label: "coach" },
  { href: "/brotherhood", icon: Users, label: "brotherhood" },
  { href: "/journey", icon: TrendingUp, label: "journey" },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-navy z-50">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {tabs.map((tab) => {
          const active = pathname === tab.href;
          const Icon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="flex flex-col items-center justify-center gap-0.5 py-2 px-3 transition-colors"
            >
              <Icon
                size={22}
                className={active ? "text-blue" : "text-white"}
              />
              {active && (
                <span className="text-[10px] text-blue font-medium">
                  {tab.label}
                </span>
              )}
            </Link>
          );
        })}
      </div>
      {/* safe area padding for notched devices */}
      <div className="bg-navy pb-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
