"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import { useAuth } from "@/context/AuthContext";

const fieldClass =
  "w-full rounded-xl border border-[var(--color-ink)]/15 bg-white px-4 py-3 text-[var(--color-ink)] outline-none transition focus:border-[var(--color-moss)] focus:ring-2 focus:ring-[var(--color-moss)]/20 disabled:opacity-60";

const labelClass = "mb-1.5 block text-sm font-medium text-[var(--color-ink)]/80";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(username, password);
      router.push("/dashboard");
    } catch {
      setError("Invalid username or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to continue to your documents.">
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block w-full">
          <span className={labelClass}>Username</span>
          <input
            type="text"
            className={fieldClass}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            disabled={submitting}
            autoComplete="username"
          />
        </label>

        <label className="block w-full">
          <span className={labelClass}>Password</span>
          <input
            type="password"
            className={fieldClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={submitting}
            autoComplete="current-password"
          />
        </label>

        <button
          type="submit"
          className="btn mt-2 w-full border-none bg-[var(--color-moss)] text-white hover:bg-[var(--color-ink)]"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <span className="loading loading-spinner loading-sm" />
              Logging in...
            </>
          ) : (
            "Login"
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-[var(--color-ink)]/70">
        No account?{" "}
        <Link
          href="/register"
          className="font-semibold text-[var(--color-moss)] underline-offset-2 hover:underline"
        >
          Register
        </Link>
      </p>
    </AuthShell>
  );
}
