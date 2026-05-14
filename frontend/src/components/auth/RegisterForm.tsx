"use client";

import { Check, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, UserRound, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, KeyboardEvent, useMemo, useState } from "react";

import { registerUser } from "@/lib/authClient";
import { saveAuthUser } from "@/lib/authStorage";

const usernamePattern = /^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/;
const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const commonPasswords = new Set(["password", "password123", "password1234", "12345678", "qwerty123", "letmein123"]);

export default function RegisterForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberDevice, setRememberDevice] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const passwordChecks = useMemo(() => {
    const normalizedPassword = password.toLowerCase();
    const normalizedUsername = username.trim().toLowerCase();
    const emailName = email.trim().split("@", 1)[0]?.toLowerCase() ?? "";

    return [
      { label: "8 to 128 characters", passed: password.length >= 8 && password.length <= 128 },
      { label: "Includes a letter", passed: /[A-Za-z]/.test(password) },
      { label: "Includes a number", passed: /\d/.test(password) },
      { label: "Not a common password", passed: password.length > 0 && !commonPasswords.has(normalizedPassword) },
      {
        label: "Does not contain your username or email name",
        passed:
          password.length > 0 &&
          (!normalizedUsername || !normalizedPassword.includes(normalizedUsername)) &&
          (emailName.length < 3 || !normalizedPassword.includes(emailName)),
      },
    ];
  }, [email, password, username]);

  const passwordReady = passwordChecks.every((check) => check.passed);

  function handlePasswordKey(event: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(event.getModifierState("CapsLock"));
  }

  function validateForm() {
    if (!usernamePattern.test(username.trim())) {
      return "Username must start with a letter or number and use only letters, numbers, dots, hyphens, or underscores.";
    }

    if (!emailPattern.test(email.trim().toLowerCase())) {
      return "Enter a valid email address.";
    }

    if (!passwordReady) {
      return "Choose a stronger password.";
    }

    if (password !== confirmPassword) {
      return "Passwords do not match.";
    }

    if (!acceptedTerms) {
      return "Review and accept the account security notice.";
    }

    return "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationMessage = validateForm();
    if (validationMessage) {
      setMessage(validationMessage);
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const data = await registerUser({
        username: username.trim(),
        email: email.trim().toLowerCase(),
        password,
        remember_device: rememberDevice,
      });

      saveAuthUser(data.user, rememberDevice, data.access_token);
      setMessage("Account created. Taking you to your ratings.");
      router.push("/");
      router.refresh();
    } catch {
      setMessage("We could not create this account. Try different details or sign in instead.");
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
        <h1 className="text-3xl font-black text-white">Create account</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-400">Start rating movies and tracking your personal catalog.</p>
      </div>

      <div className="mt-7 grid gap-4">
        <label className="grid gap-2">
          <span className="text-sm font-bold text-zinc-200">Username</span>
          <span className="relative">
            <UserRound size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              maxLength={80}
              spellCheck={false}
              disabled={submitting}
              className="h-12 w-full rounded-md border border-white/10 bg-zinc-950/80 pl-10 pr-3 text-sm font-semibold text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30 focus:ring-2 focus:ring-[var(--focus)] disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="moviefan"
            />
          </span>
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-bold text-zinc-200">Email</span>
          <span className="relative">
            <Mail size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              inputMode="email"
              maxLength={255}
              spellCheck={false}
              disabled={submitting}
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
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              type={showPassword ? "text" : "password"}
              disabled={submitting}
              className="h-12 w-full rounded-md border border-white/10 bg-zinc-950/80 pl-10 pr-12 text-sm font-semibold text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30 focus:ring-2 focus:ring-[var(--focus)] disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="8+ characters"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((current) => !current)}
              disabled={submitting}
              className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-zinc-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </span>
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-bold text-zinc-200">Confirm password</span>
          <span className="relative">
            <LockKeyhole size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              onKeyDown={handlePasswordKey}
              onKeyUp={handlePasswordKey}
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              type={showPassword ? "text" : "password"}
              disabled={submitting}
              className="h-12 w-full rounded-md border border-white/10 bg-zinc-950/80 pl-10 pr-3 text-sm font-semibold text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30 focus:ring-2 focus:ring-[var(--focus)] disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="Repeat password"
            />
          </span>
        </label>

        {capsLock ? <p className="text-xs font-semibold text-amber-300">Caps Lock is on.</p> : null}

        <div className="grid gap-2 rounded-md bg-white/[0.04] p-3 text-xs font-semibold text-zinc-400">
          {passwordChecks.map((check) => {
            const Icon = check.passed ? Check : X;
            return (
              <div key={check.label} className={check.passed ? "flex items-center gap-2 text-emerald-300" : "flex items-center gap-2"}>
                <Icon size={14} />
                {check.label}
              </div>
            );
          })}
        </div>

        {message ? (
          <p className="rounded-md border border-white/10 bg-white/[0.06] px-3 py-2 text-sm font-semibold text-zinc-200">
            {message}
          </p>
        ) : null}
      </div>

      <div className="mt-5 grid gap-3">
        <label className="flex items-start gap-2 text-sm font-semibold leading-5 text-zinc-300">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
            disabled={submitting}
            className="mt-0.5 size-4 rounded border-white/20 bg-zinc-950 accent-[var(--accent)]"
          />
          I understand this account protects my ratings and watchlist, and I will use a private password.
        </label>

        <label className="flex items-center gap-2 text-sm font-semibold text-zinc-300">
          <input
            type="checkbox"
            checked={rememberDevice}
            onChange={(event) => setRememberDevice(event.target.checked)}
            disabled={submitting}
            className="size-4 rounded border-white/20 bg-zinc-950 accent-[var(--accent)]"
          />
          Remember this device
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 flex h-12 w-full items-center justify-center rounded-md bg-[var(--accent)] px-4 text-sm font-black text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] disabled:cursor-not-allowed disabled:bg-red-950 disabled:text-zinc-400"
      >
        {submitting ? "Creating account..." : "Create account"}
      </button>

      <div className="mt-5 flex items-start gap-2 rounded-md bg-white/[0.04] p-3 text-xs leading-5 text-zinc-400">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[var(--accent-cool)]" />
        <p>Your session is stored in an HttpOnly cookie. The app only keeps basic profile display data locally.</p>
      </div>

      <p className="mt-5 text-center text-sm font-semibold text-zinc-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-black text-white transition hover:text-[var(--accent-cool)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
