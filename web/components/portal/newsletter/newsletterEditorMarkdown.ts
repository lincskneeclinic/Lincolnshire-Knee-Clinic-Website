import type { JSONContent } from "@tiptap/core";
import { markdownToEmailHtml } from "@/lib/newsletterMarkdown";

/**
 * Stored text to the HTML the editor opens. It reads the same layout the email
 * does, without the email's styling, which would be taken for bold text.
 */
export function markdownToEditorHtml(markdown: string): string {
  return markdownToEmailHtml(markdown, { bookingButtons: false })
    .replace(/ style="[^"]*"/g, "")
    .replace(/<p>(<img [^>]*>)<\/p>/g, "$1");
}

/** Text that was copied with its layout codes showing, such as "### Heading" or "**bold**". */
export function looksLikeMarkdown(text: string): boolean {
  return /^###\s/m.test(text) || /\*\*[^*\n]+\*\*/.test(text) || /\]\((?:https?:\/\/|\/)[^)]*\)/.test(text);
}

const isBold = (node: JSONContent) => Boolean(node.marks?.some((mark) => mark.type === "bold"));
const linkOf = (node: JSONContent): string | undefined => node.marks?.find((mark) => mark.type === "link")?.attrs?.href;

function inlineToMarkdown(nodes: JSONContent[] = []): string {
  const runs: { text: string; bold: boolean; href?: string }[] = [];
  for (const node of nodes) {
    const run = node.type === "hardBreak"
      ? { text: "\n", bold: false, href: undefined }
      : { text: node.text ?? "", bold: isBold(node), href: linkOf(node) };
    const last = runs[runs.length - 1];
    if (last && last.bold === run.bold && last.href === run.href) last.text += run.text;
    else runs.push(run);
  }

  // Codes must touch the words they format, so spaces are moved outside them.
  const wrap = (text: string, before: string, after: string) => {
    const [, start, middle, end] = text.match(/^(\s*)([\s\S]*?)(\s*)$/)!;
    return middle ? `${start}${before}${middle}${after}${end}` : text;
  };
  return runs
    .map(({ text, bold, href }) => {
      const linked = href ? wrap(text, "[", `](${href})`) : text;
      return bold ? wrap(linked, "**", "**") : linked;
    })
    .join("");
}

function imageToMarkdown(node: JSONContent): string {
  return `![${(node.attrs?.alt ?? "").replace(/[[\]"]/g, "")}](${node.attrs?.src})`;
}

function listItems(list: JSONContent): string[] {
  return (list.content ?? []).flatMap((item) => {
    const text: string[] = [];
    const nested: string[] = [];
    for (const child of item.content ?? []) {
      if (child.type === "bulletList" || child.type === "orderedList") nested.push(...listItems(child));
      else if (child.type === "image") text.push(imageToMarkdown(child));
      else text.push(inlineToMarkdown(child.content).replace(/\s*\n\s*/g, " ").trim());
    }
    return [text.filter(Boolean).join(" "), ...nested].filter(Boolean);
  });
}

function blockToMarkdown(node: JSONContent): string {
  switch (node.type) {
    case "heading": {
      const text = inlineToMarkdown(node.content).replace(/\*\*/g, "").replace(/\s*\n\s*/g, " ").trim();
      return text && `### ${text}`;
    }
    case "bulletList":
      return listItems(node).map((item) => `- ${item}`).join("\n");
    case "orderedList": {
      const start = Number(node.attrs?.start) || 1;
      return listItems(node).map((item, index) => `${start + index}. ${item}`).join("\n\n");
    }
    case "image":
      return imageToMarkdown(node);
    default:
      return inlineToMarkdown(node.content).trim();
  }
}

/** The editor's document back to the text that is stored and emailed. */
export function editorToMarkdown(doc: JSONContent): string {
  return (doc.content ?? []).map(blockToMarkdown).filter(Boolean).join("\n\n");
}
