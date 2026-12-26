import { useId, useRef, type ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/PageShell";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Machine } from "@/components/layout/Machine";
import { formatLongDate } from "@/lib/format";
import { lastmodFor } from "@/lib/seo-pages";
import { ResetButton } from "./actions";
import { useKeypad } from "./keypad/context";
import { Keypad, KeypadProvider, RESULT_ID } from "./keypad/Keypad";
import { ResultBar, ResultDisplay, type MainResult } from "./ResultDisplay";

interface CalculatorLayoutProps {
  eyebrow?: string;
  title: string;
  /** Short label shown in the breadcrumb trail. Defaults to title. */
  breadcrumbLabel?: string;
  description?: string;
  /** What the display shows, on the machine and at the top of a phone's screen. */
  result: MainResult;
  /** Beside the display, before the form: what the visitor must know about the result. */
  notice?: ReactNode;
  /** The <FormSection>s. */
  form: ReactNode;
  /** A <ResultTape>. */
  tape: ReactNode;
  /** Beside the tape: the composition of a cost, or what limits the estimate. */
  side?: ReactNode;
  /** The rest of the page, one band after another. */
  children?: ReactNode;
}

/**
 * The machine is the calculator: its display shows the field being filled and the result, and its
 * keys fill the form beside it. On a wide screen it stays in sight while the form scrolls.
 */
export function CalculatorLayout({
  eyebrow = "Calculadora",
  title,
  breadcrumbLabel,
  description,
  result,
  notice,
  form,
  tape,
  side,
  children,
}: CalculatorLayoutProps) {
  // The page's own lastmod, the date its JSON-LD publishes as dateModified: one
  // site-wide date here told visitors a page revised in October was last
  // looked at in June.
  const reviewedAt = lastmodFor(useLocation().pathname);
  const displayRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  return (
    <PageShell isHeaderStatic>
      <KeypadProvider>
        <ResultBar result={result} displayRef={displayRef} formRef={formRef} />
        <div className="page">
          <Breadcrumbs items={[{ label: breadcrumbLabel ?? title }]} />
          <h1 className="pb-4 lg:pb-7">{title}</h1>

          <div className="bench">
            {/* The machine follows the form inside this box, and stays behind when the tape begins. */}
            <div className="bench-rail">
              <Machine plate={eyebrow} className="bench-machine">
                <ResultDisplay ref={displayRef} result={result} />
                <Keypad />
              </Machine>
            </div>

            <div ref={formRef}>
              <div className="pb-7">
                {description ? (
                  <p className="max-w-[60ch] text-[1.12rem] leading-snug">{description}</p>
                ) : null}
                <p className="mt-2 text-base text-muted-foreground">
                  Revisado em <time dateTime={reviewedAt}>{formatLongDate(reviewedAt)}</time>
                </p>
                {notice ? <div className="mt-5 max-w-[60ch]">{notice}</div> : null}
              </div>
              <form className="form-sections" onSubmit={(event) => event.preventDefault()}>
                {form}
              </form>
            </div>

            <div id={RESULT_ID} className="scroll-mt-4 lg:scroll-mt-24">
              {tape}
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-6">{side}</div>
          </div>

          <div className="mt-12 lg:mt-16">{children}</div>
        </div>
      </KeypadProvider>
    </PageShell>
  );
}

interface FormSectionProps {
  id?: string;
  title: string;
  description?: string;
  children: ReactNode;
}

export function FormSection({ id, title, description, children }: FormSectionProps) {
  // A <legend> names its fieldset only as the fieldset's first child, and there the browser draws
  // it across the top border. The title is a paragraph instead, and the fieldset takes its
  // accessible name from it by id.
  const titleId = useId();
  return (
    <fieldset id={id} aria-labelledby={titleId} className="form-section">
      <p id={titleId} className="form-section-title">
        {title}
      </p>
      {description ? <p className="form-section-text">{description}</p> : null}
      <div className="form-fields">{children}</div>
    </fieldset>
  );
}

/** After the last section: what the form as a whole needs said, and the key that starts it over. */
export function FormEnd({ onReset, children }: { onReset: () => void; children?: ReactNode }) {
  const keypad = useKeypad();
  function reset() {
    keypad.leave();
    onReset();
  }
  return (
    <div className="grid gap-4 pb-1">
      {children}
      <div>
        <ResetButton onReset={reset} />
      </div>
    </div>
  );
}
