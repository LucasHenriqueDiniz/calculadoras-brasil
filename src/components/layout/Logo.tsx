/** The site's mark, the same drawing as public/favicon.svg. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="7" fill="#1f7a4d" />
      <rect x="7" y="5.5" width="18" height="21" rx="2.5" fill="#fff" />
      <path
        fill="#1f7a4d"
        d="M10.7 8h10.6a1.2 1.2 0 0 1 1.2 1.2v2.1a1.2 1.2 0 0 1-1.2 1.2H10.7a1.2 1.2 0 0 1-1.2-1.2V9.2A1.2 1.2 0 0 1 10.7 8Z"
      />
      <g fill="#1f7a4d">
        <rect x="9.5" y="15" width="3" height="3" rx="0.8" />
        <rect x="14.5" y="15" width="3" height="3" rx="0.8" />
        <rect x="9.5" y="19.5" width="3" height="3" rx="0.8" />
        <rect x="14.5" y="19.5" width="3" height="3" rx="0.8" />
        <rect x="19.5" y="15" width="3" height="7.5" rx="0.8" />
      </g>
    </svg>
  );
}
