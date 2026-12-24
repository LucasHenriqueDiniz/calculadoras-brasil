import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import {
  ChevronDown,
  ChevronUp,
  Delete,
  Keyboard,
  ReceiptText,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import type { WritingKey } from "@/lib/keypad";
import { KeypadContext, useKeypad, useKeypadSnapshot } from "./context";
import { createKeypadStore } from "./store";

type MovingKey = "previous" | "next";

interface KeyFace {
  key: WritingKey | MovingKey;
  label?: string;
  name?: string;
  icon?: LucideIcon;
  tone?: "mint" | "sun";
}

const KEYS: KeyFace[] = [
  { key: "7" },
  { key: "8" },
  { key: "9" },
  { key: "clear", label: "Zerar", name: "Zerar o campo", icon: RotateCcw },
  { key: "4" },
  { key: "5" },
  { key: "6" },
  { key: "delete", label: "Apagar", name: "Apagar o último número", icon: Delete },
  { key: "1" },
  { key: "2" },
  { key: "3" },
  { key: "previous", label: "Anterior", name: "Campo anterior", icon: ChevronUp, tone: "mint" },
  { key: "00" },
  { key: "0" },
  { key: ",", name: "Vírgula" },
  { key: "next", label: "Próximo", name: "Próximo campo", icon: ChevronDown, tone: "sun" },
];

const LAST_FIELD: KeyFace = {
  key: "next",
  label: "Resultado",
  name: "Ver o resultado",
  icon: ReceiptText,
  tone: "sun",
};

/** Where a calculator shows its result. The last "next" key scrolls there. */
export const RESULT_ID = "resultado";

const PRESS_MS = 110;

/** What a physical key is called on the keypad. */
function keyName(pressed: string): string {
  if (pressed === "Backspace") return "delete";
  return pressed === "." ? "," : pressed;
}

function Keys({ resultId = RESULT_ID }: { resultId?: string }) {
  const store = useKeypad();
  const { position, count } = useKeypadSnapshot();
  const isLast = count > 0 && position === count;

  function press(key: KeyFace["key"]) {
    if (key === "previous") return void store.move(-1);
    if (key !== "next") return store.press(key);
    if (store.move(1)) return;
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    document.getElementById(resultId)?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="keypad-keys" role="group" aria-label="Teclado da calculadora">
      {KEYS.map((face) => {
        const {
          key,
          label,
          name,
          icon: Icon,
          tone,
        } = face.key === "next" && isLast ? LAST_FIELD : face;
        return (
          <button
            key={key}
            type="button"
            // The fields themselves take a physical keyboard, so these 16 stops would only be in
            // the way of someone moving with Tab.
            tabIndex={-1}
            data-key={key}
            aria-label={name}
            disabled={key === "previous" && position <= 1}
            className={`key keypad-key ${tone ? `key-${tone}` : ""} ${label ? "keypad-key-named" : ""}`}
            // Keeps the cursor in the field.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => press(key)}
          >
            {Icon ? <Icon aria-hidden /> : key}
            {label ? <span>{label}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

/** The keypad on the machine. Pressing it brings back the keypad to someone who left it. */
export function Keypad() {
  const store = useKeypad();
  return (
    <div className="keypad" onPointerDown={() => store.replaceKeyboard(isTouchFirst())}>
      <Keys />
    </div>
  );
}

/**
 * The same keys at the bottom of the screen, where the phone's own keyboard would open. Only a touch
 * screen gets them: in the prerendered page they would repeat the machine's sixteen keys.
 */
function DockedKeypad({ resultId }: { resultId: string }) {
  const store = useKeypad();
  const { active, position, count, isDocked, replacesKeyboard } = useKeypadSnapshot();

  function openNativeKeyboard() {
    store.replaceKeyboard(false);
    // The phone reads the input mode when the field gets the focus, so it has to get it again.
    const input = document.activeElement;
    if (!(input instanceof HTMLInputElement)) return;
    input.blur();
    requestAnimationFrame(() => input.focus());
  }

  if (!replacesKeyboard) return null;
  return (
    <div className="keypad-dock" data-open={isDocked || undefined} inert={!isDocked}>
      <div className="keypad-dock-bar">
        <button
          type="button"
          className="key keypad-dock-button"
          aria-label="Usar o teclado do celular"
          onMouseDown={(event) => event.preventDefault()}
          onClick={openNativeKeyboard}
        >
          <Keyboard aria-hidden />
        </button>
        <p>
          <span>{active?.label}</span>
          {count > 1 ? <small>{`campo ${position} de ${count}`}</small> : null}
        </p>
        <button
          type="button"
          className="key keypad-dock-button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
          }}
        >
          Pronto
        </button>
      </div>
      <Keys resultId={resultId} />
    </div>
  );
}

function isTouchFirst(): boolean {
  return window.matchMedia("(pointer: coarse)").matches;
}

/** A numeric field of this keypad, and not of another one inside it. */
const isFieldOf = (root: Element | null, target: EventTarget | null): target is HTMLInputElement =>
  target instanceof HTMLInputElement &&
  target.dataset.keypadField !== undefined &&
  target.closest("[data-keypad-root]") === root;

interface KeypadProviderProps {
  children: ReactNode;
  /** The element the last "next" key scrolls to. */
  resultId?: string;
}

/**
 * Gives the numeric fields inside it one keypad: on the machine for a mouse, and docked at the
 * bottom of a touch screen, where it replaces the phone's keyboard and leaves the result in sight.
 * One inside another keeps its fields to itself, as the converter on the electricity page does.
 */
export function KeypadProvider({ children, resultId = RESULT_ID }: KeypadProviderProps) {
  const [store] = useState(createKeypadStore);
  const rootRef = useRef<HTMLDivElement>(null);

  // The fields report from their own effects, which run before this one.
  useEffect(() => store.start(isTouchFirst()), [store]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isFieldOf(root, event.target)) return;
      const face = root.querySelector(`.keypad [data-key="${CSS.escape(keyName(event.key))}"]`);
      if (!face) return;
      face.classList.add("is-pressed");
      setTimeout(() => face.classList.remove("is-pressed"), PRESS_MS);
    };
    root.addEventListener("keydown", onKeyDown);
    return () => root.removeEventListener("keydown", onKeyDown);
  }, []);

  function onFocus(event: FocusEvent) {
    if (!isFieldOf(rootRef.current, event.target)) return;
    store.dock(true);
    if (store.read().replacesKeyboard) {
      const input = event.target;
      requestAnimationFrame(() => input.scrollIntoView({ block: "center" }));
    }
  }
  function onBlur(event: FocusEvent) {
    const root = rootRef.current;
    if (isFieldOf(root, event.target) && !isFieldOf(root, event.relatedTarget)) store.dock(false);
  }

  return (
    <KeypadContext value={store}>
      <div ref={rootRef} data-keypad-root="" onFocus={onFocus} onBlur={onBlur}>
        {children}
        <DockedKeypad resultId={resultId} />
      </div>
    </KeypadContext>
  );
}
