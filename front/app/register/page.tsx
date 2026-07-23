"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import { useAuth } from "@/context/AuthContext";

const fieldClass =
  "w-full rounded-xl border border-[var(--color-ink)]/15 bg-white px-4 py-3 text-[var(--color-ink)] outline-none transition focus:border-[var(--color-moss)] focus:ring-2 focus:ring-[var(--color-moss)]/20 disabled:opacity-60";

const labelClass = "mb-1.5 block text-sm font-medium text-[var(--color-ink)]/80";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (password !== passwordConfirm) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      await register(username, email, password, passwordConfirm);
      router.push("/dashboard");
    } catch (err: unknown) {
      const axiosError = err as {
        response?: { data?: { detail?: string } & Record<string, string[] | string> };
      };
      const data = axiosError.response?.data;
      if (data?.detail) {
        setError(data.detail);
      } else if (data) {
        const firstKey = Object.keys(data)[0];
        const message = data[firstKey];
        setError(Array.isArray(message) ? message[0] : String(message));
      } else {
        setError("Registration failed. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create account"
      subtitle="Join Darwish Cloud Docs and start writing."
    >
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
          <span className={labelClass}>Email</span>
          <input
            type="email"
            className={fieldClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={submitting}
            autoComplete="email"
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
            autoComplete="new-password"
          />
        </label>

        <label className="block w-full">
          <span className={labelClass}>Confirm Password</span>
          <input
            type="password"
            className={fieldClass}
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            required
            disabled={submitting}
            autoComplete="new-password"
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
              Creating account...
            </>
          ) : (
            "Create Account"
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-[var(--color-ink)]/70">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[var(--color-moss)] underline-offset-2 hover:underline"
        >
          Login
        </Link>
      </p>
    </AuthShell>
  );
}
