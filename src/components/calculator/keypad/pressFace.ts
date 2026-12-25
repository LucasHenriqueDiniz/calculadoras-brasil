import type { WritingKey } from "@/lib/keypad";

const PRESS_MS = 110;

/** The key of the machine that a key of a computer's keyboard stands for. */
export function writingKey(pressed: string): WritingKey | undefined {
  if (/^\d$/.test(pressed)) return pressed as WritingKey;
  if (pressed === "Backspace") return "delete";
  if (pressed === "," || pressed === ".") return ",";
  return undefined;
}

/** Pushes the machine's key down for a moment, when a computer's keyboard did the typing. */
export function pressFace(root: Element | null, key: string) {
  const face = root?.querySelector(`[data-key="${CSS.escape(key)}"]`);
  if (!face) return;
  face.classList.add("is-pressed");
  setTimeout(() => face.classList.remove("is-pressed"), PRESS_MS);
}
