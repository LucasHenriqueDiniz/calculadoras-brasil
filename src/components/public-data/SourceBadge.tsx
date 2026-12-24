import { Link } from "@tanstack/react-router";
import { formatShortDate } from "@/lib/format";

interface SourceBadgeProps {
  sourceName: string;
  sourceLastUpdated?: string | null;
  sourceUrl?: string;
  sourcePeriod?: string;
}

export function SourceBadge({
  sourceName,
  sourceLastUpdated,
  sourceUrl,
  sourcePeriod,
}: SourceBadgeProps) {
  // The sources date their data by calendar day ("2026-10-10"). Read as a local
  // time, that was midnight UTC, the evening before in Brasília: the ANP week
  // ending 10/10 showed as "09/10". It is the data's date, not when our cache
  // last refreshed, which the old label claimed.
  const formattedDate = sourceLastUpdated ? formatShortDate(sourceLastUpdated) : "não disponível";

  const label = `Fonte: ${sourceName}${sourcePeriod ? `, período ${sourcePeriod}` : ""}, dados de ${formattedDate}`;

  return (
    <p className="field-note flex-wrap !gap-y-0">
      {sourceUrl ? (
        <a href={sourceUrl} target="_blank" rel="noreferrer" className="link link-alone">
          {label}
        </a>
      ) : (
        <span>{label}</span>
      )}
      <Link to="/metodologia" hash="fontes" className="link link-alone">
        Ver metodologia e limitações
      </Link>
    </p>
  );
}
