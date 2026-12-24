import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

const navLinks = [
  { to: "/", label: "Início" },
  { to: "/calculadoras", label: "Calculadoras" },
  { to: "/blog", label: "Blog" },
  { to: "/sobre", label: "Sobre" },
  { to: "/metodologia", label: "Metodologia" },
  { to: "/contato", label: "Contato" },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return navLinks.map((l) => (
    <Link key={l.to} to={l.to} onClick={onNavigate} activeOptions={{ exact: l.to === "/" }}>
      {l.label}
    </Link>
  ));
}

/**
 * `isStatic` lets the header scroll away on a phone, for the calculators: there the top of the
 * screen belongs to the result, and the bottom to the keypad.
 */
export function Header({ isStatic = false }: { isStatic?: boolean }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <header
      ref={rootRef}
      className={cn("site-header top-0", isStatic ? "relative lg:sticky" : "sticky")}
    >
      <div className="page flex min-h-[62px] items-center gap-4 lg:min-h-[72px]">
        <Link
          to="/"
          className="mr-auto flex min-h-12 min-w-0 items-center gap-3 rounded-xl"
          aria-label="Calcule Brasil — Início"
        >
          <Logo className="size-[38px] shrink-0" />
          <span className="flex flex-col leading-tight">
            <span className="text-[max(16px,min(1.12rem,5.2vw))] font-bold tracking-[-0.02em]">
              Calcule Brasil
            </span>
            <span className="text-[max(16px,min(1rem,4.6vw))] text-muted-foreground">
              Custos do dia a dia
            </span>
          </span>
        </Link>

        <nav className="site-nav hidden gap-0.5 md:flex" aria-label="Principal">
          <NavLinks />
        </nav>

        <button
          type="button"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="key w-12 shrink-0 px-0 [--depth:4px] md:hidden"
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>

      {open ? (
        <nav className="site-nav site-menu md:hidden" aria-label="Mobile">
          <NavLinks onNavigate={() => setOpen(false)} />
        </nav>
      ) : null}
    </header>
  );
}
