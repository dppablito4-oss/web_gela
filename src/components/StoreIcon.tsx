import type { LucideIcon } from 'lucide-react';
import {
  Archive,
  ArrowRight,
  Backpack,
  Bell,
  BookOpen,
  Briefcase,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  Diamond,
  Database,
  Download,
  Files,
  Globe,
  GraduationCap,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Moon,
  MoreHorizontal,
  NotebookPen,
  Package,
  Palette,
  Pause,
  PenTool,
  Play,
  Plus,
  ReceiptText,
  RefreshCw,
  Search,
  SearchX,
  Share2,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  Tag,
  Trash2,
  Truck,
  Upload,
  X,
} from 'lucide-react';

export const ICON_STROKE_WIDTH = 1.75;

const iconComponents = {
  search: Search,
  searchX: SearchX,
  moon: Moon,
  sun: Sun,
  arrow: ArrowRight,
  close: X,
  pin: MapPin,
  cart: ShoppingCart,
  shoppingBag: ShoppingBag,
  plus: Plus,
  minus: Minus,
  check: Check,
  trash: Trash2,
  whatsapp: MessageCircle,
  copy: Copy,
  book: BookOpen,
  creditCard: CreditCard,
  cuadernos: NotebookPen,
  escritura: PenTool,
  arte: Palette,
  papeleria: Files,
  escolares: Backpack,
  oficina: Briefcase,
  bell: Bell,
  heart: Heart,
  star: Star,
  diamond: Diamond,
  download: Download,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  chevronDown: ChevronDown,
  archive: Archive,
  sliders: SlidersHorizontal,
  refresh: RefreshCw,
  clock: Clock,
  truck: Truck,
  sparkles: Sparkles,
  instagram: Camera,
  facebook: Share2,
  share: Share2,
  receipt: ReceiptText,
  tiktok: Play,
  pause: Pause,
  play: Play,
  globe: Globe,
  moreHorizontal: MoreHorizontal,
  graduationCap: GraduationCap,
  package: Package,
  layoutGrid: LayoutGrid,
  tag: Tag,
  menu: Menu,
  upload: Upload,
  image: ImageIcon,
  logOut: LogOut,
  database: Database,
} as const satisfies Record<string, LucideIcon>;

export type StoreIconName = keyof typeof iconComponents;

export function StoreIcon({
  name,
  size = 18,
  filled = false,
  brand = false,
  className,
}: {
  name: StoreIconName;
  size?: number;
  filled?: boolean;
  brand?: boolean;
  className?: string;
}) {
  const Icon = iconComponents[name];
  const combinedClass = [brand ? 'icon-brand' : '', className ?? ''].filter(Boolean).join(' ') || undefined;

  return (
    <Icon
      size={size}
      strokeWidth={ICON_STROKE_WIDTH}
      fill={filled ? 'currentColor' : 'none'}
      className={combinedClass}
      aria-hidden="true"
    />
  );
}
