import { StoreIcon, type StoreIconName } from './StoreIcon';

interface EmptyStateProps {
  variant: 'search' | 'cart' | 'favorites';
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  className?: string;
}

const EMBLEM_BY_VARIANT: Record<EmptyStateProps['variant'], StoreIconName> = {
  search: 'searchX',
  cart: 'shoppingBag',
  favorites: 'heart',
};

export function EmptyState({
  variant,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}: EmptyStateProps) {
  const iconName = EMBLEM_BY_VARIANT[variant];

  return (
    <div className={`empty-state${className ? ` ${className}` : ''}`}>
      <div className="empty-state-emblem" aria-hidden="true">
        <StoreIcon name={iconName} size={34} brand />
        <span className="empty-state-spark">
          <StoreIcon name="sparkles" size={15} brand />
        </span>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <button type="button" className="button button-primary" onClick={onAction}>
        {actionLabel}
      </button>
    </div>
  );
}
