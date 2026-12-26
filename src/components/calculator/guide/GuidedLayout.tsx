import { useEffect, useRef, type ReactNode } from "react";
import { ChevronDown, ListOrdered } from "lucide-react";
import { useLocation } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Machine } from "@/components/layout/Machine";
import { PageShell } from "@/components/layout/PageShell";
import { ResultBar, ResultDisplay, type MainResult } from "@/components/calculator/ResultDisplay";
import { Keypad, KeypadProvider, RESULT_ID } from "@/components/calculator/keypad/Keypad";
import { formatLongDate } from "@/lib/format";
import { lastmodFor } from "@/lib/seo-pages";
import { FIELDS_ID, type FieldsFold } from "./useFieldsFold";

interface GuidedLayoutProps {
  title: string;
  description: string;
  /** The step on the machine: an <Ask>. */
  guide: ReactNode;
  /** Steps taken since the page opened. */
  moves: number;
  /** The full form, and what the display shows while it is the one being filled. */
  form: ReactNode;
  fields: FieldsFold;
  result: MainResult;
  /** Beside the machine: what the visitor must know about the result. */
  notice?: ReactNode;
  /** Where to find the first number. It gives its place to the tape. */
  finder: ReactNode;
  /** The tape has the visitor's own numbers. Until then it stays folded, and says it is an example. */
  isTapeOut: boolean;
  tapeSummary: string;
  tape: ReactNode;
  side?: ReactNode;
  children?: ReactNode;
}

/**
 * A calculator that asks for one thing at a time. The machine is the only place to type: it asks,
 * and prints the tape beside it. Who prefers the whole form opens it, and the machine then works as
 * on every other calculator, writing in the field of the turn.
 */
export function GuidedLayout({
  title,
  description,
  guide,
  moves,
  form,
  fields,
  result,
  notice,
  finder,
  isTapeOut,
  tapeSummary,
  tape,
  side,
  children,
}: GuidedLayoutProps) {
  const reviewedAt = lastmodFor(useLocation().pathname);
  const displayRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  // The key that was pressed is gone, so the reading goes on from the title of the new step. A long
  // list of keys may also have left the display above the screen.
  useEffect(() => {
    const rail = railRef.current;
    const heading = rail?.querySelector<HTMLElement>(".ask h2");
    // No step is on the display while the full form is open, even when the form starts over.
    if (moves === 0 || !rail || !heading) return;
    heading.focus({ preventScroll: true });
    if (rail.getBoundingClientRect().top < 0) rail.scrollIntoView({ block: "start" });
  }, [moves]);

  return (
    <PageShell isHeaderStatic>
      <KeypadProvider>
        {fields.isOpen ? (
          <ResultBar result={result} displayRef={displayRef} formRef={formRef} />
        ) : null}
        <div className="page">
          <div className="bench guided">
            <div className="guided-head">
              {/* On a phone the logo already leads home, and the line it takes is the next key's. */}
              <div className="hidden sm:block">
                <Breadcrumbs items={[{ label: title }]} />
              </div>
              <h1>{title}</h1>
            </div>

            <div ref={railRef} className="bench-rail">
              <Machine plate="Calculadora" className="bench-machine">
                {fields.isOpen ? (
                  <>
                    <ResultDisplay ref={displayRef} result={result} />
                    <Keypad />
                    <button
                      type="button"
                      className="key key-sun guided-return"
                      onClick={() => fields.setIsOpen(false)}
                    >
                      <ListOrdered aria-hidden /> Voltar ao passo a passo
                    </button>
                  </>
                ) : (
                  guide
                )}
              </Machine>
            </div>

            <div className="guided-paper">
              <div>
                <p className="max-w-[60ch] text-[1.12rem] leading-snug">{description}</p>
                <p className="mt-2 text-muted-foreground">
                  Revisado em <time dateTime={reviewedAt}>{formatLongDate(reviewedAt)}</time>
                </p>
              </div>

              {notice}

              {isTapeOut ? (
                <div id={RESULT_ID} className="scroll-mt-4 lg:scroll-mt-24">
                  {tape}
                </div>
              ) : (
                <>
                  {finder}
                  <Fold summary={tapeSummary}>
                    <div id={RESULT_ID} className="grid grid-cols-[minmax(0,1fr)] gap-6">
                      {tape}
                      {side}
                    </div>
                  </Fold>
                </>
              )}

              <div ref={formRef}>
                <Fold
                  id={FIELDS_ID}
                  summary="Ver todos os campos"
                  isOpen={fields.isOpen}
                  onToggle={fields.setIsOpen}
                >
                  <form className="form-sections" onSubmit={(event) => event.preventDefault()}>
                    {form}
                  </form>
                </Fold>
              </div>

              {isTapeOut ? side : null}
            </div>
          </div>

          <div className="mt-12 lg:mt-16">{children}</div>
        </div>
      </KeypadProvider>
    </PageShell>
  );
}

/** Closed text and fields, still in the page's HTML for a search engine and for "find in page". */
function Fold({
  id,
  summary,
  isOpen,
  onToggle,
  children,
}: {
  id?: string;
  summary: string;
  isOpen?: boolean;
  onToggle?: (isOpen: boolean) => void;
  children: ReactNode;
}) {
  return (
    <details
      id={id}
      className="guide-fold"
      open={isOpen}
      onToggle={(event) => onToggle?.(event.currentTarget.open)}
    >
      <summary className="key">
        {summary} <ChevronDown aria-hidden />
      </summary>
      <div className="guide-fold-body">{children}</div>
    </details>
  );
}
