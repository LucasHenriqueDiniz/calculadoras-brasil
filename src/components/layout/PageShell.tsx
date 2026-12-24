import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Machine } from "./Machine";

interface PageShellProps {
  children: ReactNode;
  /** On a phone, the header scrolls away with the page. See Header. */
  isHeaderStatic?: boolean;
}

export function PageShell({ children, isHeaderStatic }: PageShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header isStatic={isHeaderStatic} />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}

interface PageHeaderProps {
  /** Engraved on the machine, above the display. */
  eyebrow?: string;
  title: string;
  description?: string;
  /** Dates and authorship, on the display under the description. */
  meta?: ReactNode;
  /** Keys under the display. */
  keys?: ReactNode;
  /** A <Sheet>, printed out of the machine. */
  children?: ReactNode;
}

/** The top of a page that is read: the title on the machine's display, the text on paper below. */
export function PageHeader({
  eyebrow = "Calcule Brasil",
  title,
  description,
  meta,
  keys,
  children,
}: PageHeaderProps) {
  return (
    <div className="page isolate pt-2">
      <Machine plate={eyebrow}>
        <div className="lcd">
          <h1 className="max-w-[26ch]">{title}</h1>
          {description ? (
            <p className="lcd-soft mt-3 max-w-[64ch] text-[1.08rem] leading-normal">
              {description}
            </p>
          ) : null}
          {meta ? <div className="lcd-rule lcd-soft mt-5 pt-3">{meta}</div> : null}
        </div>
        {keys ? <div className="flex flex-wrap gap-x-3 gap-y-4 pt-4">{keys}</div> : null}
      </Machine>
      {children}
    </div>
  );
}
