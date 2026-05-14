"use client";

import { Eye, EyeOff, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, KeyboardEvent, useEffect, useMemo, useState } from "react";

import { loginUser } from "@/lib/authClient";
import { saveAuthUser } from "@/lib/authStorage";

const maxFailedAttempts = 5;
const lockoutMs = 30_000;

export default function LoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberDevice, setRememberDevice] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(0);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const locked = lockedUntil > now;
  const secondsLeft = useMemo(() => Math.max(1, Math.ceil((lockedUntil - now) / 1000)), [lockedUntil, now]);

  useEffect(() => {
    if (!locked) return;

    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [locked]);

  function handlePasswordKey(event: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(event.getModifierState("CapsLock"));
  }

  function validateForm() {
    const trimmedIdentifier = identifier.trim();

    if (trimmedIdentifier.length < 3) {
      return "Enter your username or email.";
    }

    if (password.length < 8) {
      return "Password must be at least 8 characters.";
    }

    return "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (locked) {
      setMessage(`Too many attempts. Try again in ${secondsLeft} seconds.`);
      return;
    }

    const validationMessage = validateForm();
    if (validationMessage) {
      setMessage(validationMessage);
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const data = await loginUser({
        username_or_email: identifier.trim(),
        password,
        remember_device: rememberDevice,
      });

      saveAuthUser(data.user, rememberDevice, data.access_token);
      setFailedAttempts(0);
      setMessage("Signed in. Taking you to your ratings.");
      router.push("/");
      router.refresh();
    } catch {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);

      if (nextAttempts >= maxFailedAttempts) {
        const currentTime = Date.now();
        setNow(currentTime);
        setLockedUntil(currentTime + lockoutMs);
        setFailedAttempts(0);
        setMessage("Too many attempts. Sign in is paused for 30 seconds.");
      } else {
        setMessage("We could not sign you in. Check your details and try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full rounded-md border border-white/10 bg-black/75 p-6 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-8"
      noValidate
    >
      <div>
        <h1 className="text-3xl font-black text-white">Sign in</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-400">Access your ratings, watchlist, and finished movies.</p>
      </div>

      <div className="mt-7 grid gap-4">
        <label className="grid gap-2">
          <span className="text-sm font-bold text-zinc-200">Username or email</span>
          <span className="relative">
            <UserRound size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              autoComplete="username"
              inputMode="email"
              maxLength={255}
              spellCheck={false}
              disabled={submitting || locked}
              className="h-12 w-full rounded-md border border-white/10 bg-zinc-950/80 pl-10 pr-3 text-sm font-semibold text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30 focus:ring-2 focus:ring-[var(--focus)] disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="name@example.com"
            />
          </span>
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-bold text-zinc-200">Password</span>
          <span className="relative">
            <LockKeyhole size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onKeyDown={handlePasswordKey}
              onKeyUp={handlePasswordKey}
              autoComplete="current-password"
              minLength={8}
              maxLength={128}
              type={showPassword ? "text" : "password"}
              disabled={submitting || locked}
              className="h-12 w-full rounded-md border border-white/10 bg-zinc-950/80 pl-10 pr-12 text-sm font-semibold text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30 focus:ring-2 focus:ring-[var(--focus)] disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="8+ characters"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((current) => !current)}
              disabled={submitting || locked}
              className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-zinc-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </span>
        </label>

        {capsLock ? <p className="text-xs font-semibold text-amber-300">Caps Lock is on.</p> : null}
        {message ? (
          <p className="rounded-md border border-white/10 bg-white/[0.06] px-3 py-2 text-sm font-semibold text-zinc-200">
            {locked ? `Too many attempts. Try again in ${secondsLeft} seconds.` : message}
          </p>
        ) : null}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm font-semibold text-zinc-300">
          <input
            type="checkbox"
            checked={rememberDevice}
            onChange={(event) => setRememberDevice(event.target.checked)}
            disabled={submitting || locked}
            className="size-4 rounded border-white/20 bg-zinc-950 accent-[var(--accent)]"
          />
          Remember this device
        </label>
        <button
          type="button"
          onClick={() => setMessage("Password reset is not connected yet. Contact support for account recovery.")}
          className="text-sm font-bold text-zinc-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
        >
          Forgot password?
        </button>
      </div>

      <button
        type="submit"
        disabled={submitting || locked}
        className="mt-6 flex h-12 w-full items-center justify-center rounded-md bg-[var(--accent)] px-4 text-sm font-black text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] disabled:cursor-not-allowed disabled:bg-red-950 disabled:text-zinc-400"
      >
        {submitting ? "Signing in..." : "Sign in"}
      </button>

      <div className="mt-5 flex items-start gap-2 rounded-md bg-white/[0.04] p-3 text-xs leading-5 text-zinc-400">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[var(--accent-cool)]" />
        <p>Only enable Remember this device on a private device. Shared devices keep your session temporary.</p>
      </div>

      <p className="mt-5 text-center text-sm font-semibold text-zinc-400">
        New to CineVault?{" "}
        <Link
          href="/register"
          className="font-black text-white transition hover:text-[var(--accent-cool)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
