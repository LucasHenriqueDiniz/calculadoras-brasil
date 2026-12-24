import { beforeEach, describe, expect, it, vi } from "vitest";
import { createKeypadStore, type KeypadField } from "../src/components/calculator/keypad/store";
import {
  printDecimal,
  readDecimal,
  textInProgress,
  type TypedNumber,
} from "../src/lib/useDecimalField";

const FOLLOWING = 4;

/** A form of numeric fields around a store, without a browser: a field reports after every change. */
function createForm(values: Record<string, number>) {
  const store = createKeypadStore();
  const ids = Object.keys(values);
  const typed: Record<string, TypedNumber | null> = {};
  const disabled = new Set<string>();
  const inputs = ids.map((_, at) => ({
    at,
    compareDocumentPosition: (other: { at: number }) => (other.at > at ? FOLLOWING : 2),
  }));

  function report(id: string) {
    const written = textInProgress(typed[id] ?? null, values[id]);
    const field: KeypadField = {
      id,
      label: id,
      text: written ?? printDecimal(values[id]),
      isWritten: written !== null,
      isDisabled: disabled.has(id),
      enter(text) {
        typed[id] = readDecimal(text);
        values[id] = typed[id].value;
        report(id);
      },
      leave() {
        typed[id] = null;
        report(id);
      },
      input: () => inputs[ids.indexOf(id)] as unknown as HTMLInputElement,
    };
    store.report(field);
  }
  ids.forEach(report);
  store.start(false);

  return {
    store,
    values,
    /** The form's own change: a reset, or a public price that arrived. */
    set(id: string, value: number) {
      values[id] = value;
      report(id);
    },
    load(id: string, isLoading: boolean) {
      if (isLoading) disabled.add(id);
      else disabled.delete(id);
      report(id);
    },
    press: (...keys: Parameters<typeof store.press>[0][]) => keys.forEach(store.press),
  };
}

beforeEach(() => {
  vi.stubGlobal("Node", { DOCUMENT_POSITION_FOLLOWING: FOLLOWING });
  vi.stubGlobal("document", { activeElement: null });
});

describe("the number the keys write", () => {
  it("starts over after the form puts another value in the field", () => {
    const form = createForm({ salary: 5000 });
    form.press("6", "00", "0");
    expect(form.values.salary).toBe(6000);

    form.set("salary", 5000);
    form.press("7");
    expect(form.values.salary).toBe(7);
  });

  it("starts over after a reset that found the value it puts back", () => {
    const form = createForm({ salary: 5000 });
    form.press("5", "00", "0");
    form.store.leave();
    form.set("salary", 5000);
    form.press("7");
    expect(form.values.salary).toBe(7);
  });

  it("starts over in a field that was left and chosen again", () => {
    const form = createForm({ salary: 5000, bonus: 0 });
    form.press("6", "0");
    form.store.move(1);
    form.press("9");
    form.store.move(-1);
    form.press("8");
    expect(form.values).toEqual({ salary: 8, bonus: 9 });
  });
});

describe("a field waiting for a public price", () => {
  it("keeps the keypad, and takes no key until the price arrives", () => {
    const form = createForm({ tariff: 0.95, fridge: 79 });
    form.load("tariff", true);
    expect(form.store.read().active?.id).toBe("tariff");

    form.press("9");
    expect(form.values).toEqual({ tariff: 0.95, fridge: 79 });

    form.set("tariff", 0.8);
    form.load("tariff", false);
    form.press("1");
    expect(form.values).toEqual({ tariff: 1, fridge: 79 });
  });

  it("is skipped by the keys that move between fields", () => {
    const form = createForm({ state: 1, tariff: 0.95, fridge: 79 });
    form.load("tariff", true);
    form.store.move(1);
    expect(form.store.read().active?.id).toBe("fridge");
    form.store.move(-1);
    expect(form.store.read().active?.id).toBe("state");
    expect(form.store.move(-1)).toBe(false);
  });
});
