import Link from "next/link";
import type { ReactNode } from "react";

const styles = {
  gold: "bg-gold text-ink hover:bg-gold-light",
  line: "border border-gold/60 text-ivory hover:border-gold-light hover:text-gold-light",
};

export function ButtonLink({ href, kind = "gold", children, className = "" }: {
  href: string;
  kind?: keyof typeof styles;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-13 items-center justify-center rounded-sm px-7 text-center font-medium transition-colors duration-300 ${styles[kind]} ${className}`}
    >
      {children}
    </Link>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center text-gold underline decoration-gold/40 underline-offset-8 transition-colors duration-300 hover:text-gold-light hover:decoration-gold-light"
    >
      {children}
    </Link>
  );
}
