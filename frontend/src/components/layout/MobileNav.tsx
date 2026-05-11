import { CircleCheck, Home, ListPlus, Trophy } from "lucide-react";
import Link from "next/link";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/top-rated", label: "Top rated", icon: Trophy },
  { href: "/watchlist", label: "Watchlist", icon: ListPlus },
  { href: "/finished", label: "Finished", icon: CircleCheck },
];

export default function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[color:rgb(8_10_14/0.92)] px-2 pb-2 pt-1 backdrop-blur-xl md:hidden">
      <div className="grid grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-md text-[11px] font-semibold text-zinc-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
