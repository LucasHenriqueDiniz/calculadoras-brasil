import {
  Children,
  Fragment,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { ChevronDown } from "lucide-react";

interface BandProps {
  title: ReactNode;
  /** Goes on the heading, which names the section. */
  id?: string;
  children: ReactNode;
}

/** A section of a page: its title on one side, its text and tables on the other. */
export function Band({ title, id, children }: BandProps) {
  return (
    <section className="band" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <div className="prose">{children}</div>
    </section>
  );
}

type Heading = ReactElement<HTMLAttributes<HTMLHeadingElement>>;

const isHeading = (node: ReactNode): node is Heading => isValidElement(node) && node.type === "h2";

function flatten(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flatten(child.props.children)
      : [child],
  );
}

/** Splits a text at its h2s: what comes before the first one, then one band for each. */
function toBands(children: ReactNode): ReactNode {
  const nodes = flatten(children);
  const first = nodes.findIndex(isHeading);
  if (first === -1) return <div className="prose">{nodes}</div>;

  const bands: { heading: Heading; body: ReactNode[] }[] = [];
  for (const node of nodes.slice(first)) {
    if (isHeading(node)) bands.push({ heading: node, body: [] });
    else bands.at(-1)?.body.push(node);
  }
  return (
    <>
      {first > 0 ? <div className="prose pb-9">{nodes.slice(0, first)}</div> : null}
      {bands.map(({ heading, body }) => (
        <Band key={heading.key} id={heading.props.id} title={heading.props.children}>
          {body}
        </Band>
      ))}
    </>
  );
}

interface ProseProps {
  children: ReactNode;
  /** When set, collapses the content into an accordion carrying this label. */
  collapsibleTitle?: string;
}

/** Text of a page on the desk. Each h2 in it opens a <Band>. */
export function Prose({ children, collapsibleTitle }: ProseProps) {
  if (!collapsibleTitle) return toBands(children);
  return (
    <details className="fold fold-large">
      <summary>
        <span>{collapsibleTitle}</span>
        <ChevronDown aria-hidden />
      </summary>
      <div>{toBands(children)}</div>
    </details>
  );
}
