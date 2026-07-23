"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import DocumentSidebar from "@/components/DocumentSidebar";
import type { Document } from "@/services/document";
import { getDocuments } from "@/services/document";
import type { SharedDocument } from "@/services/share";
import { getSharedDocuments } from "@/services/share";

type DashboardDocumentsContextValue = {
  onUpdated: (doc: Document) => void;
  onShared: () => void;
  onDeleted: (id: number) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
};

const DashboardDocumentsContext = createContext<DashboardDocumentsContextValue | null>(
  null
);

export function useDashboardDocuments() {
  const ctx = useContext(DashboardDocumentsContext);
  if (!ctx) {
    throw new Error("useDashboardDocuments must be used within DashboardShell");
  }
  return ctx;
}

function DashboardShell({ children }: { children: ReactNode }) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [sharedDocuments, setSharedDocuments] = useState<SharedDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const loadDocuments = useCallback(async () => {
    setLoadError("");
    try {
      const [owned, shared] = await Promise.all([getDocuments(), getSharedDocuments()]);
      setDocuments(owned);
      setSharedDocuments(shared);
    } catch {
      setDocuments([]);
      setSharedDocuments([]);
      setLoadError("Could not load documents. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshShared = useCallback(async () => {
    try {
      const shared = await getSharedDocuments();
      setSharedDocuments(shared);
    } catch {
      setSharedDocuments([]);
    }
  }, []);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  const handleCreated = (doc: Document) => {
    setDocuments((prev) => [doc, ...prev.filter((d) => d.id !== doc.id)]);
    setSidebarOpen(false);
  };

  const handleUpdated = (doc: Document) => {
    setDocuments((prev) => {
      const exists = prev.some((d) => d.id === doc.id);
      if (!exists) return prev;
      const next = prev.map((d) => (d.id === doc.id ? doc : d));
      return next.sort(
        (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
    });

    setSharedDocuments((prev) => {
      const exists = prev.some((d) => d.id === doc.id);
      if (!exists) return prev;
      const next = prev.map((d) =>
        d.id === doc.id
          ? { ...d, title: doc.title, updated_at: doc.updated_at }
          : d
      );
      return next.sort(
        (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
    });
  };

  const handleDeleted = (id: number) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    setSharedDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <DashboardDocumentsContext.Provider
      value={{
        onUpdated: handleUpdated,
        onShared: () => {
          void refreshShared();
        },
        onDeleted: handleDeleted,
        sidebarOpen,
        setSidebarOpen,
      }}
    >
      <div className="dashboard-canvas relative flex h-[calc(100vh-4rem)] flex-col md:flex-row">
        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close sidebar"
            className="absolute inset-0 z-20 bg-[var(--color-ink)]/35 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div
          className={`absolute inset-y-0 left-0 z-30 w-[min(100%,18rem)] transform border-r border-[var(--color-ink)]/8 bg-[#f7f4ee] transition-transform duration-200 md:static md:z-auto md:h-full md:w-72 md:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          }`}
        >
          <DocumentSidebar
            documents={documents}
            sharedDocuments={sharedDocuments}
            loading={loading}
            loadError={loadError}
            onRetry={() => {
              setLoading(true);
              void loadDocuments();
            }}
            onCreated={handleCreated}
            onNavigate={() => setSidebarOpen(false)}
          />
        </div>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex items-center gap-2 border-b border-[var(--color-ink)]/8 bg-[#f7f4ee]/90 px-3 py-2 md:hidden">
            <button
              type="button"
              className="btn btn-ghost btn-sm text-[var(--color-ink)] hover:bg-[var(--color-moss)]/10"
              onClick={() => setSidebarOpen(true)}
            >
              Documents
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
        </div>
      </div>
    </DashboardDocumentsContext.Provider>
  );
}

export default function DashboardLayoutClient({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <DashboardShell>{children}</DashboardShell>
    </ProtectedRoute>
  );
}
