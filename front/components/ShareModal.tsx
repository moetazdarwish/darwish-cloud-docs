"use client";

import { useEffect, useState } from "react";
import { getUsers, shareDocument, type ShareUser } from "@/services/share";

type Props = {
  documentId: number;
  open: boolean;
  onClose: () => void;
  onShared: () => void;
};

export default function ShareModal({ documentId, open, onClose, onShared }: Props) {
  const [users, setUsers] = useState<ShareUser[]>([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");
      setUserId("");
      try {
        const data = await getUsers();
        if (!cancelled) setUsers(data);
      } catch {
        if (!cancelled) setError("Could not load users.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [open]);

  const handleShare = async () => {
    if (!userId) {
      setError("Please select a user.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await shareDocument(documentId, Number(userId));
      onShared();
      onClose();
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { detail?: string } } };
      setError(axiosError.response?.data?.detail || "Share failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <dialog className="modal modal-open">
      <div className="modal-box rounded-2xl border border-[var(--color-ink)]/8 bg-[#f7f4ee] text-[var(--color-ink)]">
        <h3 className="font-display text-2xl tracking-tight">Share Document</h3>

        {loading ? (
          <div className="flex justify-center py-8">
            <span className="loading loading-spinner loading-md text-[var(--color-moss)]" />
          </div>
        ) : users.length === 0 ? (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-[var(--color-ink)]/65">
              No other users available to share with. Ask someone to register first.
            </p>
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <label className="block w-full">
              <span className="mb-1.5 block text-sm font-medium text-[var(--color-ink)]/80">
                Select User
              </span>
              <select
                className="w-full rounded-xl border border-[var(--color-ink)]/15 bg-white px-4 py-3 outline-none focus:border-[var(--color-moss)] focus:ring-2 focus:ring-[var(--color-moss)]/20"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                disabled={submitting}
              >
                <option value="">Choose a user</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.email || "no email"})
                  </option>
                ))}
              </select>
            </label>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}
          </div>
        )}

        <div className="modal-action">
          <button
            type="button"
            className="btn border-[var(--color-ink)]/20 bg-transparent"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn border-none bg-[var(--color-moss)] text-white hover:bg-[var(--color-ink)]"
            onClick={handleShare}
            disabled={loading || submitting || users.length === 0}
          >
            {submitting ? <span className="loading loading-spinner loading-sm" /> : "Share"}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="button" onClick={onClose}>
          close
        </button>
      </form>
    </dialog>
  );
}
