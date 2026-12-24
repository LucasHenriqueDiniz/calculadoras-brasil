import {
  useEffect,
  useId,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight, Check, Delete, Pencil, ReceiptText, X } from "lucide-react";
import { LcdValue } from "@/components/calculator/ResultDisplay";
import { RESULT_ID } from "@/components/calculator/keypad/Keypad";
import { useKeypad, useKeypadField } from "@/components/calculator/keypad/context";
import { pressFace, writingKey } from "@/components/calculator/keypad/pressFace";
import { groupThousands, type WritingKey } from "@/lib/keypad";
import { useDecimalField } from "@/lib/useDecimalField";

interface AskProps {
  /** "Passo 1 de 4". */
  place?: string;
  /** What is being asked for, by the name it has on the payslip or on the bill. */
  title: string;
  /** The same in a sentence, and where to find it. */
  help?: ReactNode;
  /** The number being typed. */
  entry?: ReactNode;
  /** Under the dashed line: the answer so far, or an example that says it is one. */
  answer?: ReactNode;
  /** The keys that answer. */
  children: ReactNode;
}

/** One field at a time: large on the machine's display, with the keys that answer it below. */
export function Ask({ place, title, help, entry, answer, children }: AskProps) {
  return (
    <>
      <div className="lcd ask">
        {place ? <p className="ask-place">{place}</p> : null}
        {/* Gets the focus at each step: see GuidedLayout. */}
        <h2 tabIndex={-1}>{title}</h2>
        {help ? <p className="ask-help">{help}</p> : null}
        {entry}
        {answer ? <div className="ask-answer lcd-rule">{answer}</div> : null}
      </div>
      <div className="ask-keys">{children}</div>
    </>
  );
}

/** What the visitor gets for the answers given so far. */
export function AskResult({
  label,
  value,
  children,
}: {
  /** Left out when the title of the display already says it. */
  label?: string;
  value: string;
  children?: ReactNode;
}) {
  return (
    <>
      {label ? <p className="ask-result-label">{label}</p> : null}
      <output className="block">
        <LcdValue value={value} />
      </output>
      {children ? <div className="ask-result-notes">{children}</div> : null}
    </>
  );
}

interface AskEntryProps {
  /** The question, for who hears the field instead of seeing it. */
  label: string;
  value: number;
  /** Nothing was typed yet: the value is the example's, and does not show. */
  isBlank?: boolean;
  prefix?: string;
  suffix?: string;
  max?: number;
  onChange: (value: number) => void;
  onEnter: () => void;
}

/**
 * The number on the display. The input is there for a keyboard, a screen reader or a paste, under
 * the figures that are seen: large, grouped, and with the cursor always at the end.
 */
export function AskEntry({
  label,
  value,
  isBlank = false,
  prefix,
  suffix,
  max,
  onChange,
  onEnter,
}: AskEntryProps) {
  const id = useId();
  const store = useKeypad();
  const field = useDecimalField(value, onChange, { max });
  const text = !field.isWritten && (isBlank || value === 0) ? "" : field.text;
  const keypad = useKeypadField({
    id,
    label,
    prefix,
    suffix,
    text,
    isWritten: field.isWritten,
    enter: field.enter,
    leave: field.leave,
  });

  // The keys of the machine write here, whatever field of the full form they wrote in before.
  useEffect(() => store.choose(id), [store, id]);

  function onKeyDown(event: ReactKeyboardEvent) {
    if (event.key === "Enter") onEnter();
  }

  return (
    <div className="ask-entry">
      <p className="figure" aria-hidden>
        {prefix ? <span>{prefix}</span> : null}
        <b>{groupThousands(text)}</b>
        <i />
        {suffix ? <span>{suffix}</span> : null}
      </p>
      <input
        id={id}
        type="text"
        autoComplete="off"
        aria-label={[label, prefix ?? suffix].filter(Boolean).join(" ")}
        {...keypad}
        value={text}
        onChange={field.input.onChange}
        onBlur={field.input.onBlur}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}

const NUMBER_KEYS: WritingKey[] = ["7", "8", "9", "4", "5", "6", "1", "2", "3", ",", "0", "delete"];

/**
 * The digits, and nothing that moves between fields: there is only one to write in. A computer's
 * keyboard works from anywhere on the page, since nothing tells a visitor to click the display.
 */
export function NumberKeys({ onEnter }: { onEnter?: () => void }) {
  const store = useKeypad();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (event.ctrlKey || event.metaKey || event.altKey || !(target instanceof Element)) return;
      if (target.closest("input, textarea, select, [role=dialog]")) return;
      if (event.key === "Enter") {
        if (!target.closest("a, button, summary")) onEnter?.();
        return;
      }
      const key = writingKey(event.key);
      if (!key) return;
      event.preventDefault();
      store.press(key);
      pressFace(rootRef.current, key);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [store, onEnter]);

  return (
    <div
      ref={rootRef}
      className="keypad ask-digits"
      role="group"
      aria-label="Teclado da calculadora"
    >
      {NUMBER_KEYS.map((key) => (
        <button
          key={key}
          type="button"
          // The field itself takes a keyboard, as on the full keypad.
          tabIndex={-1}
          data-key={key}
          aria-label={key === "," ? "Vírgula" : undefined}
          className={`key keypad-key ${key === "delete" ? "keypad-key-named" : ""}`}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => store.press(key)}
        >
          {key === "delete" ? (
            <>
              <Delete aria-hidden />
              <span>Apagar</span>
            </>
          ) : (
            key
          )}
        </button>
      ))}
    </div>
  );
}

/** The way on, and the way back beside it. */
export function AskMove({
  onNext,
  onBack,
  label,
  isDisabled,
}: {
  onNext?: () => void;
  onBack?: () => void;
  /** Says where the key leads: "Próximo: dependentes". */
  label?: string;
  isDisabled?: boolean;
}) {
  return (
    <div className="ask-move">
      {onBack ? (
        <button type="button" className="key" onClick={onBack}>
          <ArrowLeft aria-hidden /> Voltar
        </button>
      ) : null}
      {onNext ? (
        <button type="button" className="key key-sun" disabled={isDisabled} onClick={onNext}>
          {label} <ArrowRight aria-hidden />
        </button>
      ) : null}
    </div>
  );
}

export function YesNoKeys({ onYes, onNo }: { onYes: () => void; onNo: () => void }) {
  return (
    <div className="ask-yes-no">
      <button type="button" className="key key-mint" onClick={onYes}>
        <Check aria-hidden /> Sim
      </button>
      <button type="button" className="key" onClick={onNo}>
        <X aria-hidden /> Não
      </button>
    </div>
  );
}

/** An answer already given, as the key that opens its field again. */
export function AnswerKey({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: () => void;
}) {
  return (
    <button type="button" className="key answer-key" onClick={onChange}>
      <span>
        <span>{label}</span>
        <b>{value}</b>
      </span>
      <Pencil aria-hidden />
      <span className="sr-only">Mudar</span>
    </button>
  );
}

/** A step that is answered by typing a number. */
export function NumberStep({
  place,
  title,
  help,
  answer,
  prefix,
  suffix,
  max,
  value,
  isBlank = false,
  isRequired = false,
  onChange,
  nextLabel,
  onNext,
  onBack,
}: Omit<AskProps, "entry" | "children"> &
  Omit<AskEntryProps, "label" | "onEnter"> & {
    /** There is no going on without a number. */
    isRequired?: boolean;
    nextLabel?: string;
    onNext: () => void;
    onBack?: () => void;
  }) {
  const isEmpty = isRequired && (isBlank || value === 0);
  const next = () => {
    if (!isEmpty) onNext();
  };
  return (
    <Ask
      place={place}
      title={title}
      help={help}
      answer={answer}
      entry={
        <AskEntry
          label={title}
          value={value}
          isBlank={isBlank}
          prefix={prefix}
          suffix={suffix}
          max={max}
          onChange={onChange}
          onEnter={next}
        />
      }
    >
      <NumberKeys onEnter={next} />
      <AskMove onNext={next} onBack={onBack} label={nextLabel} isDisabled={isEmpty} />
    </Ask>
  );
}

/** For a step nobody has to answer: back, or straight to the result. */
export function SkipKeys({ onBack, onSkip }: { onBack: () => void; onSkip: () => void }) {
  return (
    <div className="ask-move">
      <button type="button" className="key" onClick={onBack}>
        <ArrowLeft aria-hidden /> Voltar
      </button>
      <button type="button" className="key" onClick={onSkip}>
        Pular para o resultado
      </button>
    </div>
  );
}

/** Goes down to the tape. On a wide screen the tape is already beside the machine. */
export function SeeTapeKey() {
  return (
    <button
      type="button"
      className="key key-sun lg:hidden"
      onClick={() => document.getElementById(RESULT_ID)?.scrollIntoView({ block: "start" })}
    >
      <ReceiptText aria-hidden /> Ver a conta inteira
    </button>
  );
}
