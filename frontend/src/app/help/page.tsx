"use client";

import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Mail,
  MessageSquare,
  Search,
  Star,
  ListVideo,
  Film,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import MobileNav from "@/components/layout/MobileNav";
import TopNav from "@/components/layout/TopNav";

const faqItems = [
  {
    question: "How do I rate a movie?",
    answer:
      "Open any movie page and use the rating slider to submit your score from 1 to 10. You can also add a written review. You can update your rating anytime by re-rating the same movie.",
  },
  {
    question: "How does the watchlist work?",
    answer:
      "Click the bookmark icon on any movie poster or movie detail page to add it to your watchlist. You can view and manage your full watchlist from the Watchlist page in the navigation.",
  },
  {
    question: "Can I search for any movie?",
    answer:
      "Yes! The search bar queries multiple providers including TMDb, OMDb, and our local IMDB dataset. Results are combined and deduplicated to give you the broadest possible results.",
  },
  {
    question: "Is my data private?",
    answer:
      "Absolutely. Your ratings, watchlist, and viewing history are completely private. We never share your data with third parties. You can review our privacy practices on the Privacy & Security page.",
  },
  {
    question: "How do I change my password?",
    answer:
      "Go to Account Settings from the profile menu, then scroll to the Security section. You'll need to enter your current password and your new password to make the change.",
  },
  {
    question: "What is the 'Finished' section?",
    answer:
      "The Finished section tracks movies you've completed watching. It helps you keep a record of your viewing history separate from your watchlist.",
  },
];

const quickLinks = [
  { icon: Star, label: "My Ratings", href: "/ratings", color: "text-yellow-400" },
  { icon: ListVideo, label: "Watchlist", href: "/watchlist", color: "text-blue-400" },
  { icon: Film, label: "Browse Movies", href: "/", color: "text-purple-400" },
  { icon: Search, label: "Search", href: "/search", color: "text-cyan-400" },
];

export default function HelpPage() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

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
          <span className="grid size-11 place-items-center rounded-md bg-violet-600 text-white">
            <CircleHelp size={22} />
          </span>
          <div>
            <p className="text-sm font-bold uppercase text-[var(--accent-cool)]">Support</p>
            <h1 className="text-4xl font-black sm:text-5xl">Help & Support</h1>
          </div>
        </div>

        {/* Quick links */}
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-black text-white">Quick Links</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex flex-col items-center gap-2 rounded-lg border border-white/10 bg-[var(--surface)] p-4 text-center transition hover:border-white/25 hover:bg-white/[0.07]"
                >
                  <Icon size={24} className={link.color} />
                  <span className="text-xs font-bold text-zinc-200">{link.label}</span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* FAQ */}
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-2">
            <BookOpen size={20} className="text-[var(--accent-cool)]" />
            <h2 className="text-lg font-black text-white">Frequently Asked Questions</h2>
          </div>
          <div className="grid gap-2">
            {faqItems.map((item, index) => (
              <div
                key={index}
                className="rounded-lg border border-white/10 bg-[var(--surface)] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-white/5"
                >
                  <span className="text-sm font-bold text-white">{item.question}</span>
                  <ChevronRight
                    size={16}
                    className={`shrink-0 text-zinc-400 transition-transform duration-200 ${
                      expandedFaq === index ? "rotate-90" : ""
                    }`}
                  />
                </button>
                {expandedFaq === index ? (
                  <div className="border-t border-white/10 px-4 py-3">
                    <p className="text-sm leading-relaxed text-zinc-300">{item.answer}</p>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section>
          <div className="mb-4 flex items-center gap-2">
            <MessageSquare size={20} className="text-[var(--accent-cool)]" />
            <h2 className="text-lg font-black text-white">Still need help?</h2>
          </div>
          <div className="rounded-lg border border-white/10 bg-[var(--surface)] p-6">
            <p className="text-sm leading-relaxed text-zinc-300">
              If you can&apos;t find what you&apos;re looking for, reach out to our support team.
              We typically respond within 24 hours.
            </p>
            <a
              href="mailto:support@cinevault.app"
              className="mt-4 inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--accent)]/90"
            >
              <Mail size={16} />
              Contact Support
            </a>
          </div>
        </section>
      </div>
      <MobileNav />
    </main>
  );
}
