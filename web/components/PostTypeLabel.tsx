import { POST_TYPES, type PostType } from "@/lib/postTypes";

/** The small coloured label that says what kind of post this is. */
export function PostTypeLabel({ type }: { type: PostType }) {
  const { label, color } = POST_TYPES.find((item) => item.value === type)!;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold font-sans"
      style={{ color, backgroundColor: `${color}12` }}
    >
      <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
