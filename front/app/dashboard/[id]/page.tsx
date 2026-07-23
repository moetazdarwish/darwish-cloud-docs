"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import DocumentEditor from "@/components/DocumentEditor";
import { useDashboardDocuments } from "@/components/DashboardShell";
import type { Document } from "@/services/document";
import { getDocument } from "@/services/document";

export default function DocumentPage() {
  const params = useParams<{ id: string }>();
  const { onUpdated, onShared, onDeleted } = useDashboardDocuments();
  const documentId = Number(params.id);
  const [document, setDocument] = useState<Document | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(documentId));

  useEffect(() => {
    if (!documentId) {
      return;
    }

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getDocument(documentId);
        if (!cancelled) setDocument(data);
      } catch {
        if (!cancelled) {
          setDocument(null);
          setError("Document not found.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [documentId]);

  if (!documentId) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <p className="text-[var(--color-ink)]/65">Invalid document.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[var(--color-moss)]" />
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="max-w-sm text-center">
          <p className="font-display text-xl text-[var(--color-ink)]">
            {error || "Document not found."}
          </p>
          <p className="mt-2 text-sm text-[var(--color-ink)]/65">
            It may have been deleted, or you may not have access.
          </p>
        </div>
      </div>
    );
  }

  return (
    <DocumentEditor
      key={document.id}
      document={document}
      onUpdated={onUpdated}
      onShared={onShared}
      onDeleted={onDeleted}
    />
  );
}
