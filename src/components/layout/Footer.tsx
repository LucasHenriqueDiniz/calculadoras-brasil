import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, Mail } from "lucide-react";
import { calculators } from "@/data/calculators";
import { DeskScene } from "./DeskScene";
import { Logo } from "./Logo";

const EMAIL = "lucas.hdo@hotmail.com";

const institucional = [
  { to: "/calculadoras", label: "Calculadoras" },
  { to: "/tarifa-de-energia", label: "Tarifa de energia" },
  { to: "/blog", label: "Blog" },
  { to: "/sobre", label: "Sobre" },
  { to: "/metodologia", label: "Metodologia" },
] as const;

const legal = [
  { to: "/privacidade", label: "Privacidade" },
  { to: "/termos", label: "Termos" },
  { to: "/contato", label: "Contato" },
] as const;

export function Footer() {
  return (
    <div className="site-end">
      <div className="page">
        <DeskScene />
      </div>
      <footer className="site-footer">
        <div className="page grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-6 pb-8 pt-9 lg:grid-cols-[5fr_7fr] lg:pt-12">
          <div>
            <Link to="/" className="!gap-3" aria-label="Calcule Brasil — Início">
              <Logo className="size-[38px]" />
              <span className="text-[1.12rem] font-bold tracking-[-0.02em] text-white">
                Calcule Brasil
              </span>
            </Link>
            <p className="mt-3 max-w-[46ch]">
              Calculadoras simples para custos do dia a dia. Estimativas baseadas em médias públicas
              — sempre confira valores reais antes de tomar uma decisão.
            </p>
            <a href={`mailto:${EMAIL}`} className="mt-2">
              <Mail className="size-[1.15em]" aria-hidden />
              {EMAIL}
            </a>
          </div>

          <div>
            <nav aria-label="Navegação">
              <ul className="flex flex-wrap gap-x-6 font-medium">
                {institucional.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            {/* Closed: the header and the pages already lead to them, and twenty links in a row
                are what nobody reads. */}
            <details className="footer-fold">
              <summary>
                As {calculators.length} calculadoras <ChevronDown aria-hidden />
              </summary>
              <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-x-6 pb-2 sm:grid-cols-3">
                {calculators.map((c) => (
                  <li key={c.slug}>
                    <Link to={c.path}>{c.shortTitle}</Link>
                  </li>
                ))}
              </ul>
              <Link to="/calculadoras" className="font-semibold text-white">
                Ver todas <ArrowRight className="size-[1.15em]" aria-hidden />
              </Link>
            </details>
          </div>
        </div>

        <div className="page border-t-2 border-dashed border-[#ffffff2e] pb-8 pt-3 text-base lg:flex lg:items-center lg:justify-between lg:gap-8">
          <ul className="flex flex-wrap gap-x-6" aria-label="Legal">
            {legal.map((l) => (
              <li key={l.to}>
                <Link to={l.to}>{l.label}</Link>
              </li>
            ))}
          </ul>
          <div className="mt-2 grid gap-1.5 lg:mt-0 lg:text-right">
            <p>
              Conteúdo informativo. Não constitui aconselhamento financeiro, jurídico ou
              veterinário.
            </p>
            <p>{`© ${__BUILD_DAY__.slice(0, 4)} Calcule Brasil. Todos os direitos reservados.`}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
