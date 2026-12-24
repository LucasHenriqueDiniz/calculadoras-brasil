import { calculators, type CalculatorMeta } from "@/data/calculators";
import { CalculatorKey } from "./CalculatorKey";

export function RelatedCalculators({
  excludeSlug,
  slugs,
}: {
  excludeSlug?: string;
  slugs?: string[];
}) {
  let list: CalculatorMeta[];
  if (slugs && slugs.length > 0) {
    list = slugs
      .map((s) => calculators.find((c) => c.slug === s))
      .filter((c): c is CalculatorMeta => Boolean(c));
  } else {
    list = calculators.filter((c) => c.slug !== excludeSlug);
  }

  return (
    <section aria-labelledby="related-heading" className="band">
      <h2 id="related-heading">Calculadoras relacionadas</h2>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10.4rem),1fr))] gap-x-3 gap-y-4 sm:grid-cols-2">
        {list.map((c) => (
          <li key={c.slug} className="grid">
            <CalculatorKey calculator={c} hasTagline className="max-sm:gap-2 max-sm:px-3" />
          </li>
        ))}
      </ul>
    </section>
  );
}
