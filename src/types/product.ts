export type CategoryId =
  | 'cuadernos'
  | 'escritura'
  | 'arte'
  | 'papeleria'
  | 'escolares'
  | 'oficina';

export interface Category {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ColorVariant {
  id: string;
  name: string;
  hex: string;
}

export interface OptionVariant {
  id: string;
  label: string;
  priceDelta?: number;
}

export interface ProductSizeOption {
  id: string;
  label: string;
  detail?: string;
  priceDelta?: number;
}

export interface ProductGalleryImage {
  src: string;
  alt: string;
  objectPosition?: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  isSample?: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  brand: string;
  price: number;
  previousPrice?: number;
  unit: string;
  shortDescription: string;
  description: string;
  image: string;
  imageAlt: string;
  hoverImage?: string;
  hoverImageAlt?: string;
  gallery?: ProductGalleryImage[];
  sizeLabel?: string;
  sizeOptions?: ProductSizeOption[];
  rating?: number;
  reviewCount?: number;
  reviews?: ProductReview[];
  inStock: boolean;
  isNew?: boolean;
  featured?: boolean;
  badge?: string;
  specs: ProductSpec[];
  tags: string[];
  colorVariants?: ColorVariant[];
  sizeFacets?: string[];
  optionVariants?: OptionVariant[];
  optionLabel?: string;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  categoryLabel: string;
  unitPrice: number;
  unit: string;
  quantity: number;
  image?: string;
  selectedColor?: ColorVariant;
  selectedOption?: string;
  customMeta?: string;
}

export type PriceRangeId = 'all' | 'under-10' | '10-to-25' | 'over-25';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export interface FilterState {
  search: string;
  category: CategoryId | 'all';
  priceRange: PriceRangeId;
  onlyInStock: boolean;
  onlyFavorites: boolean;
  onlyNew: boolean;
  selectedSizes: string[];
  selectedColors: string[];
  maxPrice: number | null;
  sortBy: SortOption;
}

export interface CopyServiceItem {
  id: string;
  title: string;
  summary: string;
  details: string[];
}

export interface UnhevalExamModality {
  id: string;
  title: string;
  subtitle: string;
  coverage: string;
  price: number;
}
