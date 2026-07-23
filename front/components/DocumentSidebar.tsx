"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Document } from "@/services/document";
import { createDocument } from "@/services/document";
import type { SharedDocument } from "@/services/share";
import { importDocument } from "@/services/upload";

type Props = {
  documents: Document[];
  sharedDocuments: SharedDocument[];
  loading: boolean;
  loadError?: string;
  onRetry?: () => void;
  onCreated: (doc: Document) => void;
  onNavigate?: () => void;
};

function formatUpdatedAt(value: string) {
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getErrorMessage(error: unknown): string {
  const axiosError = error as {
    response?: { data?: { detail?: string } };
  };
  return axiosError.response?.data?.detail || "Something went wrong. Please try again.";
}

export default function DocumentSidebar({
  documents,
  sharedDocuments,
  loading,
  loadError,
  onRetry,
  onCreated,
  onNavigate,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(
    null
  );

  const busy = creating || importing;

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 3000);
  };

  const openDocument = (id: number) => {
    onNavigate?.();
    router.push(`/dashboard/${id}`);
  };

  const handleNewDocument = async () => {
    if (busy) return;
    setCreating(true);
    try {
      const doc = await createDocument();
      onCreated(doc);
      openDocument(doc.id);
    } catch (error) {
      showToast("error", getErrorMessage(error));
    } finally {
      setCreating(false);
    }
  };

  const handleImportClick = () => {
    if (busy) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const doc = await importDocument(file);
      onCreated(doc);
      openDocument(doc.id);
      showToast("success", "File imported successfully.");
    } catch (error) {
      showToast("error", getErrorMessage(error));
    } finally {
      setImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <>
      <aside className="flex h-full w-full flex-col bg-transparent text-[var(--color-ink)]">
        <div className="space-y-2 border-b border-[var(--color-ink)]/8 p-4">
          <button
            type="button"
            className="btn w-full border-none bg-[var(--color-moss)] text-white hover:bg-[var(--color-ink)]"
            onClick={handleNewDocument}
            disabled={busy}
          >
            {creating ? (
              <>
                <span className="loading loading-spinner loading-sm" />
                Creating...
              </>
            ) : (
              "+ New Document"
            )}
          </button>
          <button
            type="button"
            className="btn w-full border-[var(--color-ink)]/20 bg-transparent text-[var(--color-ink)] hover:bg-white/70"
            onClick={handleImportClick}
            disabled={busy}
          >
            {importing ? (
              <>
                <span className="loading loading-spinner loading-sm" />
                Importing...
              </>
            ) : (
              "+ Import File"
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.docx"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-4">
          {loadError ? (
            <div className="space-y-3 p-3">
              <p className="text-sm text-red-700">{loadError}</p>
              {onRetry && (
                <button
                  type="button"
                  className="btn btn-sm border-[var(--color-ink)]/20 bg-transparent"
                  onClick={onRetry}
                >
                  Retry
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="px-2 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-moss)]">
                My Documents
              </div>

              {loading ? (
                <div className="flex justify-center py-6">
                  <span className="loading loading-spinner loading-md text-[var(--color-moss)]" />
                </div>
              ) : documents.length === 0 ? (
                <div className="px-2 pb-4 text-sm text-[var(--color-ink)]/65">
                  <p className="font-medium text-[var(--color-ink)]">No documents yet</p>
                  <p className="mt-1">Create a new document or import a file to get started.</p>
                </div>
              ) : (
                <ul className="mb-4 space-y-1">
                  {documents.map((doc) => {
                    const active = pathname === `/dashboard/${doc.id}`;
                    return (
                      <li key={doc.id}>
                        <Link
                          href={`/dashboard/${doc.id}`}
                          className={`doc-link ${active ? "doc-link-active" : ""}`}
                          onClick={() => onNavigate?.()}
                        >
                          <div className="min-w-0">
                            <div className="truncate font-medium">{doc.title}</div>
                            <div className="text-xs text-[var(--color-ink)]/50">
                              {formatUpdatedAt(doc.updated_at)}
                            </div>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="px-2 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-moss)]">
                Shared With Me
              </div>

              {loading ? (
                <div className="flex justify-center py-4">
                  <span className="loading loading-spinner loading-sm text-[var(--color-moss)]" />
                </div>
              ) : sharedDocuments.length === 0 ? (
                <div className="px-2 text-sm text-[var(--color-ink)]/65">
                  <p className="font-medium text-[var(--color-ink)]">No shared documents</p>
                  <p className="mt-1">Documents shared with you will appear here.</p>
                </div>
              ) : (
                <ul className="space-y-1">
                  {sharedDocuments.map((doc) => {
                    const active = pathname === `/dashboard/${doc.id}`;
                    return (
                      <li key={doc.id}>
                        <Link
                          href={`/dashboard/${doc.id}`}
                          className={`doc-link ${active ? "doc-link-active" : ""}`}
                          onClick={() => onNavigate?.()}
                        >
                          <div className="min-w-0">
                            <div className="truncate font-medium">{doc.title}</div>
                            <div className="text-xs text-[var(--color-ink)]/50">
                              {doc.owner_name} · {formatUpdatedAt(doc.updated_at)}
                            </div>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </div>
      </aside>

      {toast && (
        <div className="toast toast-top toast-end z-50">
          <div
            className={`rounded-xl border px-4 py-3 text-sm shadow-sm ${
              toast.type === "success"
                ? "border-[var(--color-moss)]/20 bg-white text-[var(--color-moss)]"
                : "border-red-200 bg-white text-red-700"
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </>
  );
}
