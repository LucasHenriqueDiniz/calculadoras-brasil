import { groupThousands, pressKey, type WritingKey } from "@/lib/keypad";

/** A numeric field of the page, as the keypad sees it. */
export interface KeypadField {
  id: string;
  label: string;
  /** What the field holds, without separators between thousands. */
  text: string;
  prefix?: string;
  suffix?: string;
  isDisabled?: boolean;
  /** Writes in the field as if the visitor had typed. */
  enter: (text: string) => void;
  /** Ends the typing, as leaving the field with the cursor does. */
  leave: () => void;
  input: () => HTMLInputElement | null;
}

export interface KeypadSnapshot {
  /** The field the keys write in. Null until the page mounts: the server knows no fields. */
  active: Pick<KeypadField, "id" | "label" | "text" | "prefix" | "suffix"> | null;
  position: number;
  count: number;
  /** The keypad stands in for the phone's own keyboard. */
  replacesKeyboard: boolean;
  /** The cursor is in a field, so the keypad has to be within reach of the thumb. */
  isDocked: boolean;
}

const EMPTY: KeypadSnapshot = {
  active: null,
  position: 0,
  count: 0,
  replacesKeyboard: false,
  isDocked: false,
};

const isSame = (a: KeypadSnapshot, b: KeypadSnapshot) =>
  a.position === b.position &&
  a.count === b.count &&
  a.replacesKeyboard === b.replacesKeyboard &&
  a.isDocked === b.isDocked &&
  a.active?.id === b.active?.id &&
  a.active?.label === b.active?.label &&
  a.active?.text === b.active?.text;

/**
 * Which field the keypad writes in, and the order the fields come in. Outside React because every
 * field of the page reports here on every render, and only the display and the keys need to know.
 */
export function createKeypadStore() {
  const fields = new Map<string, KeypadField>();
  const listeners = new Set<() => void>();
  let snapshot = EMPTY;
  let activeId: string | null = null;
  let isFresh = true;
  let isStarted = false;

  /** Fields come and go (a new appliance, the flex mode), so the order is the page's own. */
  function inOrder(): KeypadField[] {
    return [...fields.values()]
      .flatMap((field) => {
        const input = field.input();
        return input && !field.isDisabled ? [{ field, input }] : [];
      })
      .sort((a, b) =>
        a.input.compareDocumentPosition(b.input) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      )
      .map(({ field }) => field);
  }

  function publish(changes: Partial<KeypadSnapshot> = {}) {
    if (!isStarted) return;
    const list = inOrder();
    const field = list.find(({ id }) => id === activeId) ?? list[0];
    activeId = field?.id ?? null;
    const next: KeypadSnapshot = {
      ...snapshot,
      ...changes,
      active: field
        ? {
            id: field.id,
            label: field.label,
            text: groupThousands(field.text),
            prefix: field.prefix,
            suffix: field.suffix,
          }
        : null,
      position: field ? list.indexOf(field) + 1 : 0,
      count: list.length,
    };
    if (isSame(snapshot, next)) return;
    snapshot = next;
    for (const listener of listeners) listener();
  }

  const active = () => (activeId === null ? undefined : fields.get(activeId));

  function choose(id: string) {
    if (id !== activeId) active()?.leave();
    activeId = id;
    isFresh = true;
    publish();
  }

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read: () => snapshot,
    readOnServer: () => EMPTY,

    /** Called once every field of the page has reported. */
    start(replacesKeyboard: boolean) {
      isStarted = true;
      publish({ replacesKeyboard });
    },
    report(field: KeypadField) {
      fields.set(field.id, field);
      publish();
    },
    remove(id: string) {
      fields.delete(id);
      publish();
    },

    choose,
    /** The visitor typed in the field on another keyboard: the next key adds to that text. */
    typed(id: string) {
      if (id === activeId) isFresh = false;
    },
    press(key: WritingKey) {
      const field = active();
      if (!field) return;
      field.enter(pressKey(field.text, key, isFresh));
      isFresh = false;
    },
    /** Goes to the next field, or the previous one. False when there is none on that side. */
    move(step: 1 | -1): boolean {
      const list = inOrder();
      const target = list[list.findIndex(({ id }) => id === activeId) + step];
      if (!target) return false;
      // With the cursor in a field, the cursor moves too, and the focus event does the choosing.
      if (snapshot.isDocked || document.activeElement === active()?.input()) {
        target.input()?.focus();
      } else {
        choose(target.id);
      }
      return true;
    },
    dock(isDocked: boolean) {
      publish({ isDocked });
    },
    replaceKeyboard(replacesKeyboard: boolean) {
      publish({ replacesKeyboard });
    },
  };
}

export type KeypadStore = ReturnType<typeof createKeypadStore>;
