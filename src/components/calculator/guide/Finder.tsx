import { useId } from "react";

interface FinderProps {
  title: string;
  /** The name printed at the top of the document. */
  document: string;
  rows: { label: string; value: string; isMarked?: boolean }[];
}

/** A drawing of the document where the first number is printed, with that line marked. */
export function Finder({ title, document, rows }: FinderProps) {
  const captionId = useId();
  return (
    <figure className="finder" aria-labelledby={captionId}>
      <figcaption id={captionId}>{title}</figcaption>
      <div className="finder-paper">
        <p aria-hidden>
          <i />
          <span>{document}</span>
        </p>
        <dl>
          {rows.map((row) => (
            <div key={row.label} data-marked={row.isMarked || undefined}>
              <dt>{row.label}</dt>
              <dd className="figure">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </figure>
  );
}
