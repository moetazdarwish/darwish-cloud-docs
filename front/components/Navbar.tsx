"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="navbar border-b border-[var(--color-ink)]/8 bg-[#f7f4ee]/95 px-4 backdrop-blur-sm">
      <div className="flex-1">
        <Link
          href="/"
          className="btn btn-ghost h-auto min-h-0 px-2 py-1 font-display text-base font-semibold tracking-tight text-[var(--color-ink)] sm:text-lg"
        >
          Darwish Cloud Docs
        </Link>
      </div>
      <div className="flex-none gap-2">
        {user ? (
          <>
            <Link
              href="/dashboard"
              className="btn btn-ghost btn-sm text-[var(--color-ink)] hover:bg-[var(--color-moss)]/10"
            >
              Dashboard
            </Link>
            <button
              type="button"
              className="btn btn-sm border-[var(--color-ink)]/20 bg-transparent text-[var(--color-ink)] hover:bg-white/70"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              href="/login"
              className="btn btn-ghost btn-sm text-[var(--color-ink)] hover:bg-[var(--color-moss)]/10"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="btn btn-sm border-none bg-[var(--color-moss)] text-white hover:bg-[var(--color-ink)]"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
