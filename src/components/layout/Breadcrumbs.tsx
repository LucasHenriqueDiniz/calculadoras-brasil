import { Fragment } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Home } from "lucide-react";

export interface Crumb {
  label: string;
  /** TanStack Router path. When absent, this is the current item and gets no link. */
  to?: string;
}

const LINK = "inline-flex min-h-11 items-center gap-1.5 rounded-lg hover:text-foreground";

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Trilha de navegação" className="min-w-0">
      <ol className="flex items-center gap-1.5 text-[0.94rem] text-muted-foreground">
        <li className="flex shrink-0 items-center">
          <Link to="/" className={`${LINK} max-sm:-mx-3.5 max-sm:px-3.5`}>
            <Home className="size-4" aria-hidden />
            <span className="sr-only sm:not-sr-only">Início</span>
          </Link>
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <Fragment key={item.label}>
              <li aria-hidden className="shrink-0">
                <ChevronRight className="size-4" />
              </li>
              <li className={isLast ? "min-w-0 truncate" : "shrink-0"}>
                {item.to && !isLast ? (
                  <Link to={item.to} className={LINK}>
                    {item.label}
                  </Link>
                ) : (
                  <span aria-current={isLast ? "page" : undefined}>{item.label}</span>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
