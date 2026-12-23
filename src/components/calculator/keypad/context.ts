import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
  type FocusEvent,
} from "react";
import { createKeypadStore, type KeypadField, type KeypadStore } from "./store";

export const KeypadContext = createContext<KeypadStore | null>(null);

// For a field outside any calculator, which has no keypad and keeps the phone's keyboard.
const NO_KEYPAD = createKeypadStore();

export function useKeypad(): KeypadStore {
  return useContext(KeypadContext) ?? NO_KEYPAD;
}

export function useKeypadSnapshot() {
  const store = useKeypad();
  return useSyncExternalStore(store.subscribe, store.read, store.readOnServer);
}

/** Connects a numeric input to the keypad of its page. Spread the result on the input. */
export function useKeypadField(field: Omit<KeypadField, "input">) {
  const store = useKeypad();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { replacesKeyboard, active } = useKeypadSnapshot();
  const { id } = field;

  useEffect(() => {
    store.report({ ...field, input: () => inputRef.current });
  });
  useEffect(() => () => store.remove(id), [store, id]);

  const ref = useCallback((node: HTMLInputElement | null) => {
    inputRef.current = node;
  }, []);

  return {
    ref,
    inputMode: replacesKeyboard ? ("none" as const) : ("decimal" as const),
    "data-keypad-field": active?.id === id ? "active" : "",
    onFocus: (event: FocusEvent<HTMLInputElement>) => {
      store.choose(id);
      // The first digit starts a new number on a physical keyboard too. After the click that gave
      // the focus, which would put the cursor back.
      const input = event.currentTarget;
      requestAnimationFrame(() => {
        if (document.activeElement === input) input.select();
      });
    },
    onInput: () => store.typed(id),
  };
}
