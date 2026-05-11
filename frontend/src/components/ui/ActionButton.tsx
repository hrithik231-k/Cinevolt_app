import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

const variants: Record<Variant, string> = {
  primary: "bg-white text-black hover:bg-zinc-200",
  secondary: "bg-white/15 text-white ring-1 ring-white/20 hover:bg-white/25",
  ghost: "bg-black/30 text-white ring-1 ring-white/15 hover:bg-black/45",
};

const base =
  "inline-flex h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: ReactNode;
  variant?: Variant;
};

export function ActionButton({ children, icon, variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {icon}
      {children}
    </button>
  );
}

type LinkProps = {
  href: string;
  children: ReactNode;
  icon?: ReactNode;
  variant?: Variant;
  className?: string;
};

export function ActionLink({ href, children, icon, variant = "primary", className = "" }: LinkProps) {
  return (
    <Link href={href} className={`${base} ${variants[variant]} ${className}`}>
      {icon}
      {children}
    </Link>
  );
}
