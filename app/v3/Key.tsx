import type { Tag } from "./copy";

/** A proof point or chip with a key is a toggle that brings its part of the plate forward (see V3Links). */
export function Key({ tag }: { tag: Tag }) {
  if (!tag.key) return <span>{tag.label}</span>;
  return (
    <button type="button" className="v3-key" data-key={tag.key} aria-pressed="false">
      {tag.label}
    </button>
  );
}
