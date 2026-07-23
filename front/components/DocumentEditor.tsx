"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { Extension } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import { useAuth } from "@/context/AuthContext";
import EditorToolbar from "@/components/EditorToolbar";
import ShareModal from "@/components/ShareModal";
import type { Document } from "@/services/document";
import { deleteDocument, updateDocument } from "@/services/document";

type SaveStatus = "idle" | "saving" | "saved";

type Props = {
  document: Document;
  onUpdated: (doc: Document) => void;
  onShared?: () => void;
  onDeleted?: (id: number) => void;
};

function countWords(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function getBlockTypeLabel(editor: {
  isActive: (name: string, attrs?: Record<string, unknown>) => boolean;
}) {
  if (editor.isActive("heading", { level: 1 })) return "Heading 1";
  if (editor.isActive("heading", { level: 2 })) return "Heading 2";
  if (editor.isActive("heading", { level: 3 })) return "Heading 3";
  if (editor.isActive("codeBlock")) return "Code block";
  if (editor.isActive("blockquote")) return "Quote";
  return "Paragraph";
}

const ExtraShortcuts = Extension.create({
  name: "extraShortcuts",
  addKeyboardShortcuts() {
    return {
      "Mod-y": () => this.editor.commands.redo(),
      "Mod-Shift-7": () => this.editor.commands.toggleOrderedList(),
      "Mod-Shift-8": () => this.editor.commands.toggleBulletList(),
    };
  },
});

export default function DocumentEditor({
  document,
  onUpdated,
  onShared,
  onDeleted,
}: Props) {
  const { user } = useAuth();
  const router = useRouter();
  const isOwner = user?.id === document.owner;

  const [title, setTitle] = useState(document.title || "Untitled Document");
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(
    document.updated_at ? new Date(document.updated_at) : null
  );
  const [shareOpen, setShareOpen] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestRef = useRef({
    title: document.title || "Untitled Document",
    content: document.content,
  });

  const save = useCallback(
    async (payload: { title: string; content: string }) => {
      if (!payload.title.trim()) return;

      setStatus("saving");
      try {
        const updated = await updateDocument(document.id, payload);
        latestRef.current = { title: updated.title, content: updated.content };
        onUpdated(updated);
        setLastSavedAt(new Date());
        setStatus("saved");
      } catch {
        setStatus("idle");
        setToast({ type: "error", message: "Save failed. Please try again." });
        window.setTimeout(() => setToast(null), 3000);
      }
    },
    [document.id, onUpdated]
  );

  const scheduleSave = useCallback(
    (next: { title: string; content: string }) => {
      latestRef.current = next;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      setStatus("idle");
      saveTimer.current = setTimeout(() => {
        void save(next);
      }, 2000);
    },
    [save]
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Placeholder.configure({
        placeholder: "Start writing your document...",
      }),
      ExtraShortcuts,
    ],
    content: document.content || "<p></p>",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "notion-editor focus:outline-none",
      },
    },
    onUpdate: ({ editor: current }) => {
      scheduleSave({
        title: latestRef.current.title,
        content: current.getHTML(),
      });
    },
  });

  const stats = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      if (!current) {
        return { words: 0, characters: 0, blockType: "Paragraph" };
      }
      const text = current.getText();
      return {
        words: countWords(text),
        characters: text.length,
        blockType: getBlockTypeLabel(current),
      };
    },
  }) ?? { words: 0, characters: 0, blockType: "Paragraph" };

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      if (titleTimer.current) clearTimeout(titleTimer.current);
    };
  }, []);

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (titleTimer.current) clearTimeout(titleTimer.current);
    titleTimer.current = setTimeout(() => {
      const trimmed = value.trim() || "Untitled Document";
      if (trimmed !== value) setTitle(trimmed);
      scheduleSave({
        title: trimmed,
        content: editor?.getHTML() ?? latestRef.current.content,
      });
    }, 2000);
  };

  const handleDelete = async () => {
    if (!isOwner) return;
    if (!window.confirm("Delete this document?")) return;

    setDeleting(true);
    try {
      await deleteDocument(document.id);
      onDeleted?.(document.id);
      router.push("/dashboard");
    } catch {
      setToast({ type: "error", message: "Could not delete document." });
      window.setTimeout(() => setToast(null), 3000);
    } finally {
      setDeleting(false);
    }
  };

  const savedLabel = useMemo(() => {
    if (!lastSavedAt) return null;
    return lastSavedAt.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [lastSavedAt]);

  return (
    <div className="flex h-full flex-col bg-transparent">
      <div className="flex flex-wrap items-center gap-3 border-b border-[var(--color-ink)]/8 bg-[#f7f4ee]/95 px-4 py-3 backdrop-blur-sm">
        <input
          type="text"
          className="min-w-0 flex-1 bg-transparent font-display text-xl font-semibold text-[var(--color-ink)] outline-none placeholder:text-[var(--color-ink)]/35 sm:text-2xl"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="Untitled Document"
          aria-label="Document title"
        />

        {status === "saving" && (
          <span className="badge border-amber-200 bg-amber-50 font-medium text-amber-700">
            🟡 Saving...
          </span>
        )}
        {status === "saved" && (
          <span className="badge border-emerald-200 bg-emerald-50 font-medium text-emerald-700">
            🟢 Saved
          </span>
        )}

        {isOwner && (
          <>
            <button
              type="button"
              className="btn btn-sm border-none bg-[var(--color-moss)] text-white hover:bg-[var(--color-ink)]"
              onClick={() => setShareOpen(true)}
            >
              Share
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm text-red-700 hover:bg-red-50"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? <span className="loading loading-spinner loading-sm" /> : "Delete"}
            </button>
          </>
        )}
      </div>

      {editor && <EditorToolbar editor={editor} />}

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-6 sm:px-6 md:px-10">
        <div className="editor-paper mx-auto min-h-[70vh] max-w-[720px] rounded-2xl border border-[var(--color-ink)]/8 bg-white shadow-sm">
          <EditorContent editor={editor} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-ink)]/8 bg-[#f7f4ee]/95 px-4 py-2 text-xs text-[var(--color-ink)]/70 sm:text-sm">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>
            {status === "saving" ? "Saving..." : status === "saved" ? "Saved" : "Ready"}
          </span>
          <span aria-hidden>•</span>
          <span>{stats.words} words</span>
          <span aria-hidden>•</span>
          <span>{stats.characters} characters</span>
          <span aria-hidden className="hidden sm:inline">
            •
          </span>
          <span className="hidden sm:inline">{stats.blockType}</span>
        </div>
        {savedLabel && <span>Last saved {savedLabel}</span>}
      </div>

      {isOwner && (
        <ShareModal
          documentId={document.id}
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          onShared={() => {
            setToast({ type: "success", message: "Document shared successfully." });
            window.setTimeout(() => setToast(null), 3000);
            onShared?.();
          }}
        />
      )}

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
    </div>
  );
}
