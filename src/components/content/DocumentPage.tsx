import type { ReactNode } from "react";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { Sheet } from "@/components/layout/Sheet";

export interface DocumentSectionMeta {
  id: string;
  /** What the index calls it. */
  label: string;
  title: string;
}

interface DocumentPageProps {
  eyebrow: string;
  title: string;
  description: string;
  sections: readonly DocumentSectionMeta[];
  /** The accessible name of the index. */
  indexLabel: string;
  children: ReactNode;
}

/** A long text that is looked things up in, such as the terms: an index beside a printed sheet. */
export function DocumentPage({
  eyebrow,
  title,
  description,
  sections,
  indexLabel,
  children,
}: DocumentPageProps) {
  return (
    <PageShell>
      <PageHeader eyebrow={eyebrow} title={title} description={description}>
        <Sheet
          index={
            <nav aria-label={indexLabel}>
              <p className="font-bold">Nesta página</p>
              <ul className="sheet-index">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`}>{section.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          }
        >
          {children}
        </Sheet>
      </PageHeader>
    </PageShell>
  );
}

export function DocumentSection({
  section,
  children,
}: {
  section: DocumentSectionMeta;
  children: ReactNode;
}) {
  return (
    <section id={section.id} className="sheet-section">
      <h2>{section.title}</h2>
      <div className="prose">{children}</div>
    </section>
  );
}
