// Draws the clinic's social post design on a canvas: photo on top fading into
// dark blue, serif headline, teal accents, and the see-through logo with the
// clinic name in a top corner (never in a white box).
//
// Logo rules: top left by default. Top right only when the top left is much
// busier or brighter than the top right (usually a face or the main subject), or
// when staff choose it. A soft dark fade in that corner keeps it readable on any
// photo. It cannot recognise faces or knees, so every picture still needs a look.

import { POST_TYPES, PostType } from "@/lib/postTypes";

export type TemplateKind = "cover" | "point" | "closing" | "story";
export type LogoCorner = "auto" | "left" | "right";

export interface TemplateInput {
  kind: TemplateKind;
  title: string;
  text?: string;
  /** Shown bottom right, for example "2 of 7". */
  page?: string;
  number?: number;
  photoUrl?: string;
  /** Which part of the photo to keep, 0 (left or top) to 100 (right or bottom). */
  focusX?: number;
  focusY?: number;
  logoCorner?: LogoCorner;
  /** Draws a small coloured category label: top right, or above the headline on stories. */
  category?: PostType;
}

const NAVY = "#07304a";
const TEAL = "#2bb5a8";
const LIGHT_TEAL = "#7fe0d6";
const SOFT = "#e3f1f2";
const SERIF = '"Source Serif 4", Georgia, serif';
const SANS = "Inter, system-ui, sans-serif";
const LOGO_URL = "/brand/lkc-logo-k-transparent.png";
const WIDTH = 1080;
const LABEL_HEIGHT = 40;
/** Room the label takes above a story headline, where the bottom is covered by the app. */
const STORY_LABEL_SPACE = 60;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("The photo could not be loaded."));
    img.src = src;
  });
}

function drawPhoto(ctx: CanvasRenderingContext2D, img: HTMLImageElement, height: number, focusX = 50, focusY = 50) {
  const scale = Math.max(WIDTH / img.naturalWidth, height / img.naturalHeight);
  const sw = WIDTH / scale;
  const sh = height / scale;
  const sx = (img.naturalWidth - sw) * (focusX / 100);
  const sy = (img.naturalHeight - sh) * (focusY / 100);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, WIDTH, height);
}

/** Wraps text to the width, keeping any line breaks already in it. */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    lines.push(line);
  }
  return lines;
}

interface Block {
  lines: string[];
  font: string;
  color: string;
  lineHeight: number;
  gap: number;
}

function block(ctx: CanvasRenderingContext2D, text: string, weight: number, size: number, family: string, color: string, leading: number, gap: number, width: number): Block {
  const font = `${weight} ${size}px ${family}`;
  ctx.font = font;
  return { lines: wrap(ctx, text, width), font, color, lineHeight: size * leading, gap };
}

const heightOf = (blocks: Block[]) => blocks.reduce((sum, b) => sum + b.gap + b.lines.length * b.lineHeight, 0);

function drawBlocks(ctx: CanvasRenderingContext2D, blocks: Block[], x: number, top: number) {
  let y = top;
  ctx.textBaseline = "middle";
  for (const b of blocks) {
    y += b.gap;
    ctx.font = b.font;
    ctx.fillStyle = b.color;
    for (const line of b.lines) {
      ctx.fillText(line, x, y + b.lineHeight / 2);
      y += b.lineHeight;
    }
  }
}

/** Builds the blocks at full size, then shrinks the type until they fit. */
function fit(build: (scale: number) => Block[], maxHeight: number): Block[] {
  for (let scale = 1; scale > 0.55; scale -= 0.05) {
    const blocks = build(scale);
    if (heightOf(blocks) <= maxHeight) return blocks;
  }
  throw new Error("There are too many words for this picture. Shorten the text.");
}

const BRAND_HEIGHT = 84;
const BRAND_MARGIN = 52;

/** How much is going on in an area: fine detail, plus brightness that white text would fight with. */
function busyness(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number): number {
  const { data } = ctx.getImageData(x, y, width, height);
  let detail = 0;
  let light = 0;
  let count = 0;
  const luma = (i: number) => 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  for (let row = 0; row < height - 4; row += 4) {
    for (let col = 0; col < width - 4; col += 4) {
      const i = (row * width + col) * 4;
      const here = luma(i);
      detail += Math.abs(here - luma(i + 16)) + Math.abs(here - luma(i + width * 16));
      light += here;
      count++;
    }
  }
  return detail / count + (light / count) * 0.08;
}

function drawBrand(ctx: CanvasRenderingContext2D, logo: HTMLImageElement, top: number, choice: LogoCorner = "auto") {
  const logoWidth = (logo.naturalWidth / logo.naturalHeight) * BRAND_HEIGHT;
  ctx.font = `700 34px ${SANS}`;
  const name = "Lincolnshire Knee Clinic";
  const width = Math.ceil(logoWidth + 20 + ctx.measureText(name).width);
  const rightX = WIDTH - BRAND_MARGIN - width;

  let right = choice === "right";
  if (choice === "auto") {
    const leftBusy = busyness(ctx, BRAND_MARGIN, top, width, BRAND_HEIGHT);
    const rightBusy = busyness(ctx, rightX, top, width, BRAND_HEIGHT);
    // Stays on the left unless the right is clearly calmer.
    right = leftBusy > 12 && rightBusy < leftBusy * 0.6;
  }
  const x = right ? rightX : BRAND_MARGIN;

  // A soft fade spreading in from that corner (from the side on stories), so the
  // words read on any photo without looking like a box or a badge.
  ctx.save();
  ctx.translate(right ? WIDTH : 0, top > 200 ? top + BRAND_HEIGHT / 2 : 0);
  ctx.scale(1, 0.36);
  const radius = width * 1.75;
  const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  fade.addColorStop(0, "rgba(7,48,74,0.88)");
  fade.addColorStop(0.45, "rgba(7,48,74,0.66)");
  fade.addColorStop(1, "rgba(7,48,74,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.restore();

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 10;
  ctx.drawImage(logo, x, top, logoWidth, BRAND_HEIGHT);
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(name, x + logoWidth + 20, top + BRAND_HEIGHT / 2);
  ctx.restore();
  return right;
}

function drawLabel(ctx: CanvasRenderingContext2D, category: PostType, x: number, top: number, fromRight = false) {
  const type = POST_TYPES.find((t) => t.value === category);
  if (!type) return;
  ctx.save();
  ctx.font = `600 22px ${SANS}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const width = 18 + 11 + 9 + ctx.measureText(type.label).width + 18;
  if (fromRight) x -= width;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(x, top, width, LABEL_HEIGHT, LABEL_HEIGHT / 2);
  ctx.fill();
  ctx.fillStyle = type.color;
  ctx.beginPath();
  ctx.arc(x + 23.5, top + LABEL_HEIGHT / 2, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText(type.label, x + 38, top + LABEL_HEIGHT / 2 + 1);
  ctx.restore();
}

export async function renderClinicPicture(input: TemplateInput): Promise<HTMLCanvasElement> {
  await Promise.all(
    [`700 88px ${SERIF}`, `400 40px ${SANS}`, `600 30px ${SANS}`, `700 40px ${SANS}`].map((f) => document.fonts.load(f))
  );
  const logo = await loadImage(LOGO_URL);
  const photo = input.photoUrl && input.kind !== "closing" ? await loadImage(input.photoUrl) : null;
  if (!photo && input.kind !== "closing") throw new Error("Choose a photo first.");

  const isStory = input.kind === "story";
  const height = isStory ? 1920 : 1350;
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser cannot draw pictures.");
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, WIDTH, height);

  const textWidth = WIDTH - 72 - 64;
  const labelSpace = input.category && isStory ? STORY_LABEL_SPACE : 0;
  // The label sits level with the clinic name, on the side the logo is not. On the
  // first slide of a carousel it stays clear of Instagram's own slide counter.
  const labelAtTop = (brandOnRight: boolean) => {
    if (!input.category) return;
    const inset = input.page?.startsWith("1 of ") ? 150 : 60;
    const top = BRAND_MARGIN + (BRAND_HEIGHT - LABEL_HEIGHT) / 2;
    drawLabel(ctx, input.category, brandOnRight ? BRAND_MARGIN : WIDTH - inset, top, !brandOnRight);
  };
  const serif = (text: string, size: number, gap: number) => block(ctx, text, 700, size, SERIF, "#ffffff", 1.07, gap, textWidth);
  const sans = (text: string, size: number, color: string, gap: number, weight = 400) =>
    block(ctx, text, weight, size, SANS, color, 1.4, gap, textWidth);

  if (input.kind === "cover" || isStory) {
    // Words sit on the blue below the photo. On stories they stay above the
    // reply bar.
    const textBottom = isStory ? 1380 : input.page ? 1190 : 1270;
    const blocks = fit(
      (s) => [serif(input.title, (isStory ? 92 : 100) * s, 0), ...(input.text ? [sans(input.text, 46 * s, SOFT, 26 * s)] : [])],
      (isStory ? 520 : 470) - labelSpace
    );
    const textTop = textBottom - heightOf(blocks);
    const photoHeight = Math.round(textTop - labelSpace + 50);
    drawPhoto(ctx, photo!, photoHeight, input.focusX, input.focusY);
    const fade = ctx.createLinearGradient(0, photoHeight * 0.62, 0, photoHeight);
    fade.addColorStop(0, "rgba(7,48,74,0)");
    fade.addColorStop(0.97, NAVY);
    ctx.fillStyle = fade;
    ctx.fillRect(0, photoHeight * 0.62, WIDTH, photoHeight * 0.38 + 1);
    drawBlocks(ctx, blocks, 72, textTop);
    // Instagram covers the very top of a story with the account name.
    const brandOnRight = drawBrand(ctx, logo, isStory ? 270 : BRAND_MARGIN, input.logoCorner);
    if (!isStory) labelAtTop(brandOnRight);
    else if (input.category) drawLabel(ctx, input.category, 72, textTop - STORY_LABEL_SPACE);
  } else if (input.kind === "point") {
    drawPhoto(ctx, photo!, 750, input.focusX, input.focusY);
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 740, WIDTH, height - 740);
    ctx.fillStyle = TEAL;
    ctx.fillRect(0, 740, WIDTH, 10);
    if (input.number !== undefined) {
      ctx.beginPath();
      ctx.arc(72 + 56, 744, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `700 64px ${SERIF}`;
      ctx.fillStyle = NAVY;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(input.number), 72 + 56, 748);
      ctx.textAlign = "left";
    }
    const blocks = fit(
      (s) => [serif(input.title, 76 * s, 0), ...(input.text ? [sans(input.text, 48 * s, SOFT, 26 * s)] : [])],
      1220 - 838
    );
    drawBlocks(ctx, blocks, 72, 838);
    labelAtTop(drawBrand(ctx, logo, BRAND_MARGIN, input.logoCorner));
  } else {
    const blocks = fit(
      (s) => [
        serif(input.title, 84 * s, 0),
        ...(input.text ? [sans(input.text, 46 * s, SOFT, 44 * s)] : []),
        sans("www.lincsknee.com/book-appointment", 40 * s, LIGHT_TEAL, 40 * s, 700),
        sans("General information only. It does not replace individual medical advice.", 30 * s, "#bcd7de", 48 * s),
      ],
      1220 - 210
    );
    drawBlocks(ctx, blocks, 72, 210);
    labelAtTop(drawBrand(ctx, logo, BRAND_MARGIN, input.logoCorner));
  }

  if (input.page) {
    ctx.font = `600 30px ${SANS}`;
    ctx.fillStyle = "#a9d8d6";
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(input.page, WIDTH - 72, height - 102);
    ctx.textAlign = "left";
  }
  return canvas;
}

/** Saves a drawn picture to the website's storage and returns its address. */
export async function uploadCanvas(canvas: HTMLCanvasElement, name: string): Promise<string> {
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The picture could not be saved."))), "image/jpeg", 0.92)
  );
  return uploadPhoto(new File([blob], `${name}.jpg`, { type: "image/jpeg" }));
}

export async function uploadPhoto(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/portal/content-pipeline/upload", { method: "POST", body: form });
  const data = await res.json();
  if (!data.success || !data.url) throw new Error(data.error || "Upload failed.");
  return data.url;
}
