import type { ReactNode } from "react";
import Link from "next/link";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-[#1d5a6e] px-4 py-10">
      <Link href="/" className="text-2xl font-bold text-white">
        Coral
      </Link>
      {children}
    </main>
  );
}
