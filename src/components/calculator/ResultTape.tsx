import { useEffect, useRef, useState, type ReactNode } from "react";
import { CopyResultButton, PrintResultButton, ShareResultButton } from "./actions";
import { WarningList } from "./results";

export interface TapeRow {
  label: string;
  value: string;
  subtext?: ReactNode;
  /** A total: it comes after a dashed line, in larger figures. */
  isFinal?: boolean;
}

export interface TapeSection {
  title: string;
  rows: TapeRow[];
}

interface ResultTapeProps {
  /** The first title heads the tape. */
  sections: TapeSection[];
  warnings?: string[];
  /** What "Copiar resultado" copies. */
  copyText: string;
  /** What "Copiar link" copies before the address, and what a screen reader calls it. */
  share: { title: string; text: string };
  /** It comes out of the machine now, because of something the visitor pressed. */
  isFresh?: boolean;
  /** Printed after the rows. */
  children?: ReactNode;
}

type Motion = "is-printing" | "is-torn" | undefined;

/** The whole result as the machine prints it. Copying tears the tape, and another one comes out. */
export function ResultTape({
  sections,
  warnings = [],
  copyText,
  share,
  isFresh = false,
  children,
}: ResultTapeProps) {
  const paperRef = useRef<HTMLDivElement>(null);
  const [motion, setMotion] = useState<Motion>(isFresh ? "is-printing" : undefined);

  // Prints when the visitor scrolls down to it. A tape already on screen stays as it is.
  useEffect(() => {
    const paper = paperRef.current;
    if (!paper) return;
    let isFirst = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!isFirst) setMotion("is-printing");
        observer.disconnect();
      }
      isFirst = false;
    });
    observer.observe(paper);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="tape">
      <div className="tape-window">
        <div
          ref={paperRef}
          className={`tape-paper ${motion ?? ""}`}
          onAnimationEnd={() => setMotion(motion === "is-torn" ? "is-printing" : undefined)}
        >
          <p className="tape-brand figure" aria-hidden>
            CALCULE BRASIL
          </p>
          {sections.map((section) => (
            <div key={section.title} className="tape-section">
              <p className="tape-title">{section.title}</p>
              <dl className="tape-rows">
                {section.rows.map((row) => (
                  <div key={row.label} className="tape-row" data-total={row.isFinal || undefined}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                    {row.subtext ? <dd>{row.subtext}</dd> : null}
                  </div>
                ))}
              </dl>
            </div>
          ))}
          {children ? <div className="tape-extra">{children}</div> : null}
          {warnings.length > 0 ? (
            <div className="tape-extra">
              <WarningList warnings={warnings} />
            </div>
          ) : null}
        </div>
      </div>
      <div className="tape-actions">
        <CopyResultButton text={copyText} onCopied={() => setMotion("is-torn")} />
        <ShareResultButton title={share.title} text={share.text} />
        <PrintResultButton />
      </div>
    </div>
  );
}
