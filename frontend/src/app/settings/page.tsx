import TopNav from "@/components/layout/TopNav";
import MobileNav from "@/components/layout/MobileNav";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import AccountSettingsForm from "@/components/settings/AccountSettingsForm";

export const metadata = {
  title: "Account Settings - CineVault",
  description: "Manage your account settings",
};

export default function SettingsPage() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-white">
      <TopNav />
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 transition hover:text-white"
          >
            <ChevronLeft size={18} />
            Back to home
          </Link>
        </div>

        <div className="rounded-lg border border-white/10 bg-[var(--surface)] p-8">
          <h1 className="mb-2 text-3xl font-black text-white">Account Settings</h1>
          <p className="mb-8 text-zinc-400">Manage your account information and preferences</p>

          <AccountSettingsForm />
        </div>
      </div>
      <MobileNav />
    </main>
  );
}
