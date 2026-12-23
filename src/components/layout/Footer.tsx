import { Link } from "@tanstack/react-router";
import { ArrowRight, Mail } from "lucide-react";
import type { ReactNode } from "react";
import { calculators } from "@/data/calculators";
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

function FooterList({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="font-bold text-white">{title}</p>
      {children}
    </div>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="page grid gap-9 pb-10 pt-11 md:grid-cols-12 lg:pt-14">
        <div className="md:col-span-4">
          <Link to="/" className="!gap-3" aria-label="Calcule Brasil — Início">
            <Logo className="size-[38px]" />
            <span className="text-[1.12rem] font-bold tracking-[-0.02em] text-white">
              Calcule Brasil
            </span>
          </Link>
          <p className="mt-3 max-w-[46ch]">
            Calculadoras simples para custos do dia a dia. Estimativas baseadas em médias públicas —
            sempre confira valores reais antes de tomar uma decisão.
          </p>
          <a href={`mailto:${EMAIL}`} className="mt-2">
            <Mail className="size-[1.15em]" aria-hidden />
            {EMAIL}
          </a>
        </div>

        <div className="md:col-span-4">
          <FooterList title="Calculadoras">
            <ul className="mt-1 grid grid-cols-2 gap-x-4">
              {calculators.map((c) => (
                <li key={c.slug}>
                  <Link to={c.path}>{c.shortTitle}</Link>
                </li>
              ))}
            </ul>
            <Link to="/calculadoras" className="font-semibold text-white">
              Ver todas <ArrowRight className="size-[1.15em]" aria-hidden />
            </Link>
          </FooterList>
        </div>

        <div className="grid grid-cols-2 gap-x-4 md:col-span-4">
          <FooterList title="Navegação">
            <ul className="mt-1">
              {institucional.map((l) => (
                <li key={l.to}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </FooterList>
          <FooterList title="Legal">
            <ul className="mt-1">
              {legal.map((l) => (
                <li key={l.to}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </FooterList>
        </div>
      </div>

      <div className="page flex flex-col gap-2 border-t-2 border-dashed border-[#ffffff2e] pb-9 pt-5 text-[0.93rem] md:flex-row md:justify-between">
        <p>{`© ${__BUILD_YEAR__} Calcule Brasil. Todos os direitos reservados.`}</p>
        <p>
          Conteúdo informativo. Não constitui aconselhamento financeiro, jurídico ou veterinário.
        </p>
      </div>
    </footer>
  );
}
