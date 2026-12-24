"use client";

import React, { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { SITE_URL } from "@/lib/site";
import { editorToMarkdown, looksLikeMarkdown, markdownToEditorHtml } from "./newsletterEditorMarkdown";

const WEBSITE_PICTURES = [
  { file: "winter-walk.jpg", name: "Couple on a winter walk", alt: "A couple in warm coats walking hand in hand on a winter path" },
  {
    file: "steps-and-knee-osteoarthritis.png",
    name: "Step count chart",
    alt: "Bar chart: daily steps fell by 1,000 or more in 42 in 100 people with knee osteoarthritis and 30 in 100 people without it",
  },
  {
    file: "knee-acl-diagram.jpg",
    name: "Knee diagram showing the ACL",
    alt: "Diagram of the front of the knee showing the kneecap, thigh bone, shin bone and anterior cruciate ligament",
  },
];

const NOT_LISTED = /^(in this issue|sources|references|landmark references|disclaimer)$/i;

interface NewsletterTextEditorProps {
  /** Read once when the editor opens. Give the component a new `key` to open other text. */
  initialMarkdown: string;
  onChange: (markdown: string) => void;
  disabled: boolean;
}

type Panel = "link" | "picture" | null;

export function NewsletterTextEditor({ initialMarkdown, onChange, disabled }: NewsletterTextEditorProps) {
  const [panel, setPanel] = useState<Panel>(null);
  const [linkUrl, setLinkUrl] = useState("");
  const [pictureAlt, setPictureAlt] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    content: markdownToEditorHtml(initialMarkdown),
    extensions: [
      // Only what the email layout can show, so the editor never promises more.
      StarterKit.configure({
        heading: { levels: [3] },
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        italic: false,
        strike: false,
        underline: false,
        link: { openOnClick: false, autolink: false, defaultProtocol: "https", protocols: ["mailto", "tel"] },
      }),
      Image,
    ],
    editorProps: {
      attributes: {
        "aria-label": "Newsletter text",
        role: "textbox",
        "aria-multiline": "true",
        class: "newsletter-text min-h-full p-5 focus:outline-none",
      },
      handlePaste: (_view, event) => {
        const text = event.clipboardData?.getData("text/plain") ?? "";
        if (!looksLikeMarkdown(text)) return false;
        event.preventDefault();
        editor?.commands.insertContent(markdownToEditorHtml(text));
        return true;
      },
    },
    onUpdate: ({ editor: current }) => onChange(editorToMarkdown(current.getJSON())),
  });

  // `disabled` changes while saving or sending; the editor keeps its own copy.
  React.useEffect(() => {
    if (editor && editor.isEditable === disabled) editor.setEditable(!disabled, false);
  }, [editor, disabled]);

  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current?.isActive("bold") ?? false,
      heading: current?.isActive("heading") ?? false,
      bullets: current?.isActive("bulletList") ?? false,
      numbers: current?.isActive("orderedList") ?? false,
      link: current?.isActive("link") ?? false,
      hasSelection: current ? !current.state.selection.empty : false,
      canUndo: current?.can().undo() ?? false,
      canRedo: current?.can().redo() ?? false,
    }),
  });

  if (!editor) return <div className="h-full bg-white rounded-xl" />;

  const openPanel = (next: Panel) => {
    setMessage("");
    if (next === "link") setLinkUrl(editor.getAttributes("link").href ?? "");
    if (next === "picture") setPictureAlt("");
    setPanel(panel === next ? null : next);
  };

  const applyLink = () => {
    const typed = linkUrl.trim();
    if (!typed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      const href = /^(https?:|mailto:|tel:)/i.test(typed) ? typed : typed.startsWith("/") ? `${SITE_URL}${typed}` : `https://${typed}`;
      if (/[\s()"<>]/.test(href)) {
        setMessage("That address contains characters that would break the link.");
        return;
      }
      const chain = editor.chain().focus().extendMarkRange("link");
      if (active?.hasSelection || active?.link) chain.setLink({ href }).run();
      else chain.insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] }).run();
    }
    setPanel(null);
  };

  /** Just after the paragraph, list or picture being edited, never inside it. */
  const afterCurrentBlock = () => {
    const { selection } = editor.state;
    return selection.$to.depth > 0 ? selection.$to.after(1) : selection.to;
  };

  const addPicture = (src: string, alt: string) => {
    editor.chain().focus().insertContentAt(afterCurrentBlock(), { type: "image", attrs: { src, alt } }).run();
    setPanel(null);
  };

  const uploadPicture = async (file: File) => {
    setIsUploading(true);
    setMessage("");
    try {
      const form = new FormData();
      form.append("file", file);
      const data = await (await fetch("/api/portal/content-pipeline/upload", { method: "POST", body: form })).json();
      if (!data.success) throw new Error(data.error);
      addPicture(data.url, pictureAlt.trim());
    } catch (error) {
      setMessage(error instanceof Error && error.message ? error.message : "The picture was not added. Please try again.");
    } finally {
      setIsUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const addContentsList = () => {
    const headings: string[] = [];
    let start: number | null = null;
    let end = 0;
    const topLevel: { type: string; text: string; from: number; to: number }[] = [];
    editor.state.doc.forEach((node, offset) => {
      topLevel.push({ type: node.type.name, text: node.textContent.trim(), from: offset, to: offset + node.nodeSize });
    });
    topLevel.forEach((block, index) => {
      if (block.type !== "heading" || !block.text) return;
      if (/^in this issue$/i.test(block.text)) {
        // Replace an earlier list instead of adding a second one.
        const next = topLevel[index + 1];
        start = block.from;
        end = next?.type === "bulletList" ? next.to : block.to;
      } else if (!NOT_LISTED.test(block.text)) headings.push(block.text);
    });
    if (headings.length === 0) {
      setMessage("Add some headings first. The list is made from them.");
      return;
    }
    const content = [
      { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "In this issue" }] },
      {
        type: "bulletList",
        content: headings.map((text) => ({ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text }] }] })),
      },
    ];
    // New lists go after the opening paragraph.
    const opening = topLevel[0]?.type === "paragraph" ? topLevel[0].to : 0;
    const at = start === null ? { from: opening, to: opening } : { from: start, to: end };
    setMessage("");
    editor.chain().focus().insertContentAt(at, content).run();
  };

  const addBookingButton = () => {
    editor
      .chain()
      .focus()
      .insertContentAt(afterCurrentBlock(), {
        type: "paragraph",
        content: [{ type: "text", text: "Book a consultation", marks: [{ type: "link", attrs: { href: `${SITE_URL}/book-appointment` } }] }],
      })
      .run();
  };

  const button = (label: React.ReactNode, title: string, onClick: () => void, options: { on?: boolean; off?: boolean } = {}) => (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={options.on}
      disabled={disabled || options.off}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`min-h-9 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
        options.on
          ? "bg-clinical-teal border-clinical-teal text-white"
          : "border-portal-border/20 text-portal-text hover:bg-portal-text/10"
      }`}
    >
      {label}
    </button>
  );
  const field = "w-full bg-portal-surface border border-portal-border/20 text-portal-text placeholder-portal-text/40 text-sm rounded-lg p-2.5 focus:outline-none focus:border-clinical-teal";

  return (
    <div className="flex flex-col h-full border border-portal-border/15 rounded-xl overflow-hidden">
      <div role="toolbar" aria-label="Text formatting" className="flex flex-wrap gap-1.5 p-2 bg-portal-surface-alt border-b border-portal-border/15">
        {button(<strong>B</strong>, "Bold", () => editor.chain().focus().toggleBold().run(), { on: active?.bold })}
        {button("Heading", "Heading", () => editor.chain().focus().toggleHeading({ level: 3 }).run(), { on: active?.heading })}
        {button("• List", "Bullet list", () => editor.chain().focus().toggleBulletList().run(), { on: active?.bullets })}
        {button("1. List", "Numbered list", () => editor.chain().focus().toggleOrderedList().run(), { on: active?.numbers })}
        {button("Link", "Link", () => openPanel("link"), { on: panel === "link" || active?.link })}
        {button("Picture", "Picture", () => openPanel("picture"), { on: panel === "picture" })}
        {button("In this issue", "Add or update the In this issue list", addContentsList)}
        {button("Booking button", "Add a booking button", addBookingButton)}
        {button("↶", "Undo", () => editor.chain().focus().undo().run(), { off: !active?.canUndo })}
        {button("↷", "Redo", () => editor.chain().focus().redo().run(), { off: !active?.canRedo })}
      </div>

      {panel === "link" && !disabled && (
        <form
          className="flex flex-wrap items-end gap-2 p-3 bg-portal-surface-alt border-b border-portal-border/15"
          onSubmit={(event) => {
            event.preventDefault();
            applyLink();
          }}
        >
          <label className="flex-1 min-w-48 text-xs text-portal-text/80 space-y-1">
            <span className="block">Web address. Leave empty to remove the link.</span>
            <input autoFocus value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} placeholder="www.lincsknee.com/recovery" className={field} />
          </label>
          <button type="submit" className="min-h-10 px-4 rounded-lg bg-clinical-teal hover:bg-clinical-teal-hover text-white text-xs font-bold cursor-pointer">
            Save link
          </button>
        </form>
      )}

      {panel === "picture" && !disabled && (
        <div className="p-3 bg-portal-surface-alt border-b border-portal-border/15 space-y-3 text-xs text-portal-text/80">
          <p>Choose a picture that is already on your website:</p>
          <div className="flex flex-wrap gap-2">
            {WEBSITE_PICTURES.map((picture) => (
              <button
                key={picture.file}
                type="button"
                onClick={() => addPicture(`${SITE_URL}/images/newsletter/${picture.file}`, picture.alt)}
                className="w-28 text-left rounded-lg border border-portal-border/20 overflow-hidden hover:border-clinical-teal cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/images/newsletter/${picture.file}`} alt="" className="w-full h-16 object-cover bg-white" />
                <span className="block p-1.5 leading-tight">{picture.name}</span>
              </button>
            ))}
          </div>
          <label className="block space-y-1">
            <span className="block">Or add your own. First describe it, for readers who can&apos;t see pictures:</span>
            <input value={pictureAlt} onChange={(event) => setPictureAlt(event.target.value.replace(/["[\]<>]/g, ""))} placeholder="For example: a man cycling along a river" className={field} />
          </label>
          <p>The file goes on the internet as soon as you choose it. Don&apos;t use patient photos or scans without written consent.</p>
          <input
            ref={fileInput}
            type="file"
            accept="image/png,image/jpeg"
            aria-label="Choose a picture file"
            disabled={!pictureAlt.trim() || isUploading}
            onChange={(event) => event.target.files?.[0] && uploadPicture(event.target.files[0])}
            className="block text-xs disabled:opacity-40"
          />
          {isUploading && <p role="status">Adding the picture...</p>}
        </div>
      )}

      {message && (
        <p role="alert" className="px-3 py-2 text-xs text-amber-300 bg-amber-500/10 border-b border-amber-500/25">
          {message}
        </p>
      )}

      <div className={`flex-1 overflow-y-auto bg-white ${disabled ? "opacity-70" : "cursor-text"}`} onClick={(event) => event.target === event.currentTarget && editor.commands.focus("end")}>
        <EditorContent editor={editor} className="h-full" />
      </div>
    </div>
  );
}
