import { Bell, Search } from "lucide-react";
import Link from "next/link";

import ProfileMenu from "./ProfileMenu";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/top-rated", label: "Top rated" },
  { href: "/watchlist", label: "Watchlist" },
  { href: "/finished", label: "Finished" },
];

export default function TopNav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[color:rgb(8_10_14/0.74)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="text-lg font-black uppercase text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
        >
          CineVault
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-medium text-zinc-300 md:flex">
          {navItems.map((item) => (
            <Link key={item.href} className="transition hover:text-white" href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/search"
            aria-label="Search"
            className="grid size-10 place-items-center rounded-md text-zinc-200 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
          >
            <Search size={20} />
          </Link>
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="hidden size-10 place-items-center rounded-md text-zinc-200 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] sm:grid"
          >
            <Bell size={20} />
          </Link>
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
}
