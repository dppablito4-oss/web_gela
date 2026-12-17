import type { LucideIcon } from 'lucide-react';
import {
  Database,
  Image as ImageIcon,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { ICON_STROKE_WIDTH } from '../StoreIcon';

const adminIconComponents = {
  database: Database,
  image: ImageIcon,
  layoutGrid: LayoutGrid,
  logOut: LogOut,
  menu: Menu,
  package: Package,
  refresh: RefreshCw,
  upload: Upload,
} as const satisfies Record<string, LucideIcon>;

export type AdminIconName = keyof typeof adminIconComponents;

export function AdminIcon({
  name,
  size = 18,
  className,
}: {
  name: AdminIconName;
  size?: number;
  className?: string;
}) {
  const Icon = adminIconComponents[name];
  return (
    <Icon
      size={size}
      strokeWidth={ICON_STROKE_WIDTH}
      className={className}
      aria-hidden="true"
    />
  );
}
