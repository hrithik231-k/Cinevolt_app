import Image from "next/image";
import Link from "next/link";

import RegisterForm from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-black px-4 py-6 text-white sm:px-6 lg:px-8">
      <Image
        src="https://image.tmdb.org/t/p/w1280/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover opacity-45"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.86)_0%,rgba(0,0,0,0.58)_42%,rgba(0,0,0,0.92)_100%)]" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-48px)] w-full max-w-6xl flex-col">
        <header className="flex items-center justify-between">
          <Link
            href="/"
            className="text-2xl font-black uppercase text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
          >
            CineVault
          </Link>
        </header>

        <section className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_440px]">
          <div className="hidden max-w-2xl lg:block">
            <p className="text-sm font-black uppercase text-[var(--accent-cool)]">Your rating profile</p>
            <h2 className="mt-4 text-6xl font-black leading-none">Build your movie record.</h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-zinc-300">
              Create a private profile for ratings, finished movies, and your personal watchlist.
            </p>
          </div>

          <RegisterForm />
        </section>
      </div>
    </main>
  );
}
