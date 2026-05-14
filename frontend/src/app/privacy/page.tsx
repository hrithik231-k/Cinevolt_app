"use client";

import { ChevronLeft, Cookie, Eye, History, Lock, Shield, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

import MobileNav from "@/components/layout/MobileNav";
import TopNav from "@/components/layout/TopNav";
import { getStoredUser } from "@/lib/authStorage";

const privacySections = [
  {
    icon: Lock,
    title: "Password",
    description: "Change your password or enable two-factor authentication.",
    action: "Change password",
    href: "/settings",
  },
  {
    icon: Eye,
    title: "Profile Visibility",
    description: "Your profile and ratings are private by default. Only you can see your watchlist and rating history.",
    status: "Private",
  },
  {
    icon: History,
    title: "Viewing History",
    description: "CineVault stores your viewing history locally to power recommendations. You can clear it at any time.",
    action: "Clear history",
  },
  {
    icon: Cookie,
    title: "Cookies & Sessions",
    description: "We use a secure HTTP-only cookie for authentication. No tracking or advertising cookies are used.",
    status: "Essential only",
  },
];

export default function PrivacyPage() {
  const router = useRouter();

  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      router.push("/login");
    }
  }, [router]);

  function handleClearHistory() {
    if (typeof window !== "undefined") {
      const keys = Object.keys(window.localStorage).filter(
        (k) => k.startsWith("cinevault.history") || k.startsWith("cinevault.finished"),
      );
      keys.forEach((k) => window.localStorage.removeItem(k));
      alert("Viewing history cleared.");
    }
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-white">
      <TopNav />
      <div className="mx-auto max-w-3xl px-4 pb-24 pt-24 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 transition hover:text-white"
          >
            <ChevronLeft size={18} />
            Back to home
          </Link>
        </div>

        <div className="flex items-center gap-3 mb-10">
          <span className="grid size-11 place-items-center rounded-md bg-emerald-600 text-white">
            <ShieldCheck size={22} />
          </span>
          <div>
            <p className="text-sm font-bold uppercase text-[var(--accent-cool)]">Security</p>
            <h1 className="text-4xl font-black sm:text-5xl">Privacy & Security</h1>
          </div>
        </div>

        {/* Trust banner */}
        <div className="mb-8 flex items-start gap-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-5">
          <Shield size={24} className="mt-0.5 shrink-0 text-emerald-400" />
          <div>
            <p className="text-sm font-bold text-emerald-200">Your data is protected</p>
            <p className="mt-1 text-sm leading-relaxed text-zinc-300">
              CineVault never shares your personal information with third parties.
              Passwords are hashed with bcrypt and all API communication uses secure cookies.
            </p>
          </div>
        </div>

        <div className="grid gap-4">
          {privacySections.map((section) => {
            const Icon = section.icon;
            return (
              <div
                key={section.title}
                className="rounded-lg border border-white/10 bg-[var(--surface)] p-5"
              >
                <div className="flex items-start gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-md bg-white/10 text-zinc-300">
                    <Icon size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-base font-black text-white">{section.title}</h2>
                      {section.status ? (
                        <span className="shrink-0 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                          {section.status}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-400">{section.description}</p>
                    {section.action ? (
                      section.href ? (
                        <Link
                          href={section.href}
                          className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[var(--accent-cool)] transition hover:text-white"
                        >
                          {section.action} →
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={handleClearHistory}
                          className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[var(--accent-cool)] transition hover:text-white"
                        >
                          {section.action} →
                        </button>
                      )
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <MobileNav />
    </main>
  );
}
