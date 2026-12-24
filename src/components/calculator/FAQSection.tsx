import { ChevronDown } from "lucide-react";

export interface FAQItem {
  question: string;
  answer: string;
}

export function FAQSection({
  items,
  title = "Perguntas frequentes",
}: {
  items: FAQItem[];
  title?: string;
}) {
  return (
    <section aria-labelledby="faq-heading" className="band">
      <div>
        <h2 id="faq-heading">{title}</h2>
        <p className="mt-3 max-w-[40ch] text-muted-foreground">
          Tire as principais dúvidas sobre como interpretar e usar a estimativa.
        </p>
      </div>
      <div>
        {items.map((item) => (
          <details key={item.question} className="fold first:border-t-0">
            <summary>
              <span className="text-pretty">{item.question}</span>
              <ChevronDown aria-hidden />
            </summary>
            <p className="max-w-[68ch] pb-5 pr-9 text-lcd-soft">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
