interface EmptyStateProps {
  variant: 'search' | 'cart' | 'favorites';
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  className?: string;
}

function EmptyStateIllustration({ variant }: { variant: EmptyStateProps['variant'] }) {
  if (variant === 'cart') {
    return (
      <svg
        width="104"
        height="88"
        viewBox="0 0 104 88"
        fill="none"
        className="empty-state-svg"
        aria-hidden="true"
      >
        <circle cx="52" cy="44" r="36" fill="currentColor" opacity="0.08" />
        <rect
          x="28"
          y="26"
          width="48"
          height="42"
          rx="8"
          stroke="currentColor"
          strokeWidth="2.2"
          opacity="0.72"
        />
        <path
          d="M40 26v-4a12 12 0 0 1 24 0v4"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M42 46h20M46 55h12"
          stroke="var(--accent-text)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="75" cy="24" r="6" fill="var(--accent-fill)" opacity="0.9" />
      </svg>
    );
  }

  if (variant === 'favorites') {
    return (
      <svg
        width="104"
        height="88"
        viewBox="0 0 104 88"
        fill="none"
        className="empty-state-svg"
        aria-hidden="true"
      >
        <circle cx="52" cy="44" r="36" fill="currentColor" opacity="0.08" />
        <rect
          x="24"
          y="20"
          width="40"
          height="48"
          rx="6"
          stroke="currentColor"
          strokeWidth="2.2"
          opacity="0.72"
        />
        <path
          d="M34 33h20M34 42h14"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M66 64s-12-7.5-12-16a7 7 0 0 1 12-4.9A7 7 0 0 1 78 48c0 8.5-12 16-12 16Z"
          fill="var(--accent-fill)"
          opacity="0.92"
        />
      </svg>
    );
  }

  return (
    <svg
      width="104"
      height="88"
      viewBox="0 0 104 88"
      fill="none"
      className="empty-state-svg"
      aria-hidden="true"
    >
      <circle cx="52" cy="44" r="36" fill="currentColor" opacity="0.08" />
      <rect
        x="24"
        y="18"
        width="40"
        height="50"
        rx="6"
        stroke="currentColor"
        strokeWidth="2.2"
        opacity="0.7"
      />
      <path
        d="M34 31h20M34 40h15M34 49h10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle
        cx="67"
        cy="53"
        r="12"
        fill="var(--surface)"
        stroke="var(--accent-text)"
        strokeWidth="2.4"
      />
      <path
        d="M76 62l9 9"
        stroke="var(--accent-text)"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function EmptyState({
  variant,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}: EmptyStateProps) {
  return (
    <div className={`empty-state${className ? ` ${className}` : ''}`}>
      <EmptyStateIllustration variant={variant} />
      <h3>{title}</h3>
      <p>{description}</p>
      <button type="button" className="button button-primary" onClick={onAction}>
        {actionLabel}
      </button>
    </div>
  );
}
