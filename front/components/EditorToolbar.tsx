"use client";

import type { ReactNode } from "react";
import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Eraser,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  SquareCode,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react";

type Props = {
  editor: Editor;
};

const TEXT_COLORS = [
  { label: "Default", value: "" },
  { label: "Ink", value: "#14231f" },
  { label: "Moss", value: "#2f5d50" },
  { label: "Accent", value: "#c45c26" },
  { label: "Blue", value: "#1d4ed8" },
  { label: "Red", value: "#b91c1c" },
];

const HIGHLIGHT_COLORS = [
  { label: "None", value: "" },
  { label: "Yellow", value: "#fef08a" },
  { label: "Green", value: "#bbf7d0" },
  { label: "Blue", value: "#bfdbfe" },
  { label: "Pink", value: "#fbcfe8" },
  { label: "Orange", value: "#fed7aa" },
];

function ToolbarButton({
  tip,
  active,
  disabled,
  onClick,
  children,
}: {
  tip: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <div className="tooltip tooltip-bottom" data-tip={tip}>
      <button
        type="button"
        className={`editor-toolbar-btn ${active ? "editor-toolbar-btn-active" : ""}`}
        onClick={onClick}
        disabled={disabled}
        aria-label={tip}
      >
        {children}
      </button>
    </div>
  );
}

function Divider() {
  return <div className="mx-1 hidden h-6 w-px bg-[var(--color-ink)]/12 sm:block" aria-hidden />;
}

function getBlockLabel(editor: Editor) {
  if (editor.isActive("heading", { level: 1 })) return "Heading 1";
  if (editor.isActive("heading", { level: 2 })) return "Heading 2";
  if (editor.isActive("heading", { level: 3 })) return "Heading 3";
  return "Paragraph";
}

export default function EditorToolbar({ editor }: Props) {
  useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current?.isActive("bold") ?? false,
      italic: current?.isActive("italic") ?? false,
      underline: current?.isActive("underline") ?? false,
      strike: current?.isActive("strike") ?? false,
      h1: current?.isActive("heading", { level: 1 }) ?? false,
      h2: current?.isActive("heading", { level: 2 }) ?? false,
      h3: current?.isActive("heading", { level: 3 }) ?? false,
      bullet: current?.isActive("bulletList") ?? false,
      ordered: current?.isActive("orderedList") ?? false,
      quote: current?.isActive("blockquote") ?? false,
      code: current?.isActive("code") ?? false,
      codeBlock: current?.isActive("codeBlock") ?? false,
      alignLeft: current?.isActive({ textAlign: "left" }) ?? false,
      alignCenter: current?.isActive({ textAlign: "center" }) ?? false,
      alignRight: current?.isActive({ textAlign: "right" }) ?? false,
      canUndo: current?.can().undo() ?? false,
      canRedo: current?.can().redo() ?? false,
      blockLabel: current ? getBlockLabel(current) : "Paragraph",
    }),
  });

  const blockLabel = getBlockLabel(editor);

  return (
    <div className="editor-toolbar sticky top-0 z-10 flex flex-wrap items-center gap-1 border-b border-[var(--color-ink)]/8 bg-[#f7f4ee]/95 px-3 py-2 backdrop-blur-md">
      <ToolbarButton
        tip="Undo (Ctrl+Z)"
        disabled={!editor.can().undo()}
        onClick={() => editor.chain().focus().undo().run()}
      >
        <Undo2 size={16} />
      </ToolbarButton>
      <ToolbarButton
        tip="Redo (Ctrl+Y)"
        disabled={!editor.can().redo()}
        onClick={() => editor.chain().focus().redo().run()}
      >
        <Redo2 size={16} />
      </ToolbarButton>

      <Divider />

      <div className="dropdown">
        <div
          tabIndex={0}
          role="button"
          className="editor-toolbar-btn editor-toolbar-dropdown"
          aria-label="Text style"
        >
          <Pilcrow size={16} />
          <span className="hidden text-xs font-semibold sm:inline">{blockLabel}</span>
        </div>
        <ul
          tabIndex={0}
          className="dropdown-content menu z-20 mt-1 w-44 rounded-xl border border-[var(--color-ink)]/10 bg-white p-2 shadow-lg"
        >
          <li>
            <button type="button" onClick={() => editor.chain().focus().setParagraph().run()}>
              Paragraph
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            >
              Heading 1
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            >
              Heading 2
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            >
              Heading 3
            </button>
          </li>
        </ul>
      </div>

      <ToolbarButton
        tip="Heading 1"
        active={editor.isActive("heading", { level: 1 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
      >
        <Heading1 size={16} />
      </ToolbarButton>
      <ToolbarButton
        tip="Heading 2"
        active={editor.isActive("heading", { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 size={16} />
      </ToolbarButton>
      <ToolbarButton
        tip="Heading 3"
        active={editor.isActive("heading", { level: 3 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        <Heading3 size={16} />
      </ToolbarButton>

      <Divider />

      <ToolbarButton
        tip="Bold (Ctrl+B)"
        active={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold size={16} />
      </ToolbarButton>
      <ToolbarButton
        tip="Italic (Ctrl+I)"
        active={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic size={16} />
      </ToolbarButton>
      <ToolbarButton
        tip="Underline (Ctrl+U)"
        active={editor.isActive("underline")}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <Underline size={16} />
      </ToolbarButton>
      <ToolbarButton
        tip="Strikethrough"
        active={editor.isActive("strike")}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <Strikethrough size={16} />
      </ToolbarButton>

      <Divider />

      <div className="dropdown">
        <div
          tabIndex={0}
          role="button"
          className="editor-toolbar-btn editor-toolbar-dropdown"
          aria-label="Text color"
        >
          <span className="text-xs font-bold" style={{ color: "#c45c26" }}>
            A
          </span>
          <span className="hidden text-xs font-semibold sm:inline">Color</span>
        </div>
        <ul
          tabIndex={0}
          className="dropdown-content menu z-20 mt-1 w-40 rounded-xl border border-[var(--color-ink)]/10 bg-white p-2 shadow-lg"
        >
          {TEXT_COLORS.map((color) => (
            <li key={color.label}>
              <button
                type="button"
                onClick={() => {
                  if (!color.value) {
                    editor.chain().focus().unsetColor().run();
                  } else {
                    editor.chain().focus().setColor(color.value).run();
                  }
                }}
              >
                <span
                  className="inline-block h-3 w-3 rounded-full border border-[var(--color-ink)]/15"
                  style={{ background: color.value || "#ffffff" }}
                />
                {color.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="dropdown">
        <div
          tabIndex={0}
          role="button"
          className="editor-toolbar-btn editor-toolbar-dropdown"
          aria-label="Highlight"
        >
          <Highlighter size={16} />
          <span className="hidden text-xs font-semibold sm:inline">Highlight</span>
        </div>
        <ul
          tabIndex={0}
          className="dropdown-content menu z-20 mt-1 w-40 rounded-xl border border-[var(--color-ink)]/10 bg-white p-2 shadow-lg"
        >
          {HIGHLIGHT_COLORS.map((color) => (
            <li key={color.label}>
              <button
                type="button"
                onClick={() => {
                  if (!color.value) {
                    editor.chain().focus().unsetHighlight().run();
                  } else {
                    editor.chain().focus().toggleHighlight({ color: color.value }).run();
                  }
                }}
              >
                <span
                  className="inline-block h-3 w-3 rounded-full border border-[var(--color-ink)]/15"
                  style={{ background: color.value || "#ffffff" }}
                />
                {color.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Divider />

      <ToolbarButton
        tip="Align left"
        active={editor.isActive({ textAlign: "left" })}
        onClick={() => editor.chain().focus().setTextAlign("left").run()}
      >
        <AlignLeft size={16} />
      </ToolbarButton>
      <ToolbarButton
        tip="Align center"
        active={editor.isActive({ textAlign: "center" })}
        onClick={() => editor.chain().focus().setTextAlign("center").run()}
      >
        <AlignCenter size={16} />
      </ToolbarButton>
      <ToolbarButton
        tip="Align right"
        active={editor.isActive({ textAlign: "right" })}
        onClick={() => editor.chain().focus().setTextAlign("right").run()}
      >
        <AlignRight size={16} />
      </ToolbarButton>

      <Divider />

      <ToolbarButton
        tip="Bullet list (Ctrl+Shift+8)"
        active={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List size={16} />
      </ToolbarButton>
      <ToolbarButton
        tip="Numbered list (Ctrl+Shift+7)"
        active={editor.isActive("orderedList")}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered size={16} />
      </ToolbarButton>

      <Divider />

      <ToolbarButton
        tip="Blockquote"
        active={editor.isActive("blockquote")}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <Quote size={16} />
      </ToolbarButton>
      <ToolbarButton
        tip="Inline code"
        active={editor.isActive("code")}
        onClick={() => editor.chain().focus().toggleCode().run()}
      >
        <Code size={16} />
      </ToolbarButton>
      <ToolbarButton
        tip="Code block"
        active={editor.isActive("codeBlock")}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
      >
        <SquareCode size={16} />
      </ToolbarButton>
      <ToolbarButton
        tip="Horizontal rule"
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
      >
        <Minus size={16} />
      </ToolbarButton>

      <Divider />

      <ToolbarButton
        tip="Clear formatting"
        onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
      >
        <Eraser size={16} />
      </ToolbarButton>
    </div>
  );
}
