"use client";

import { CircleHelp, LogOut, Settings, ShieldCheck, Star, UserRound } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { logoutUser } from "@/lib/authClient";
import { clearAuthSession, getStoredUser, type StoredUser } from "@/lib/authStorage";

const profileOptions = [
  { label: "Account settings", icon: Settings, href: "/settings" },
  { label: "My ratings", icon: Star, href: "/ratings" },
  { label: "Privacy & security", icon: ShieldCheck, href: "/privacy" },
  { label: "Help & support", icon: CircleHelp, href: "/help" },
];

export default function ProfileMenu() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<StoredUser | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function handleLogout() {
    try {
      await logoutUser();
    } catch {
      // Local cleanup still completes if the API is unavailable.
    }

    clearAuthSession();
    setOpen(false);
    router.push("/login");
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label="Profile"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="grid size-10 place-items-center rounded-md bg-white/10 text-zinc-200 ring-1 ring-white/10 transition hover:bg-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
      >
        <UserRound size={20} />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-12 w-[280px] overflow-hidden rounded-md border border-white/10 bg-[var(--surface)] shadow-2xl shadow-black/50 ring-1 ring-black/20"
        >
          <div className="flex items-center gap-3 border-b border-white/10 p-4">
            <Image
              src="/profile-avatar.svg"
              alt="Profile picture"
              width={52}
              height={52}
              className="size-[52px] rounded-full bg-[var(--surface-strong)] object-cover ring-1 ring-white/15"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-black text-white">
                {user?.username ?? "Guest"}
              </p>
              <p className="truncate text-xs text-zinc-400">
                {user?.email ?? "Not signed in"}
              </p>
            </div>
          </div>

          <div className="p-2">
            {profileOptions.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    router.push(item.href);
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-semibold text-zinc-200 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
                >
                  <Icon size={18} className="text-zinc-400" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="border-t border-white/10 p-2">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-bold text-red-200 transition hover:bg-red-500/15 hover:text-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
            >
              <LogOut size={18} />
              Log out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
