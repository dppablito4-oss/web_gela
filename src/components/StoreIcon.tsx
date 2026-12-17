import type { LucideIcon } from 'lucide-react';
import {
  Archive,
  ArrowRight,
  Backpack,
  BookOpen,
  Briefcase,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Files,
  GraduationCap,
  Heart,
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
  menu: Menu,
  cart: ShoppingCart,
  shoppingBag: ShoppingBag,
  plus: Plus,
  minus: Minus,
  check: Check,
  trash: Trash2,
  whatsapp: MessageCircle,
  copy: Copy,
  book: BookOpen,
  cuadernos: NotebookPen,
  escritura: PenTool,
  arte: Palette,
  papeleria: Files,
  escolares: Backpack,
  oficina: Briefcase,
  heart: Heart,
  download: Download,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  chevronDown: ChevronDown,
  archive: Archive,
  sliders: SlidersHorizontal,
  clock: Clock,
  sparkles: Sparkles,
  star: Star,
  share: Share2,
  receipt: ReceiptText,
  pause: Pause,
  play: Play,
  moreHorizontal: MoreHorizontal,
  graduationCap: GraduationCap,
  package: Package,
  tag: Tag,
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
