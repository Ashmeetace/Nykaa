export type CategoryFilter =
  | 'All'
  | 'Skincare'
  | 'Sun Protection'
  | 'Haircare'
  | 'Body Care'
  | 'Personal Hygiene';

export type ProductDepartment = Exclude<CategoryFilter, 'All'>;

export type CollectionFilter =
  | 'All'
  | 'Flagship Essentials'
  | 'Oily & Acne-Prone'
  | 'Dry & Barrier Repair'
  | 'Sensitive & Calming'
  | 'Glow & Tone Care'
  | 'Hair & Body Rituals';

export type SortOption =
  | 'featured'
  | 'popular'
  | 'rating'
  | 'price-asc'
  | 'price-desc'
  | 'discount';

export type LibraryTab = 'ingredients' | 'routines' | 'safety';

export interface ProductVariant {
  id: string;
  label: string;
  colorHex?: string;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  shadeOrVariant?: string;
  comment: string;
}

export interface Product {
  id: string;
  docId: string;
  slug: string;
  name: string;
  brand: string;
  category: ProductDepartment;
  subCategory: string;
  collections: Exclude<CollectionFilter, 'All'>[];
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  image: string;
  images?: string[];
  imageFit?: 'cover' | 'contain';
  tagline: string;
  description: string;
  texture?: string;
  suitableTypes: string;
  skinTags: string[];
  keyActives: string[];
  ingredients?: string;
  howToUse: string;
  precautions: string;
  volumeOrWeight: string;
  countryOfOrigin?: string;
  stockNote?: string;
  variants: ProductVariant[];
  reviews: ProductReview[];
}

export interface IngredientEntry {
  id: string;
  name: string;
  category: string;
  primaryFunctions: string;
  suitableTypes: string;
  recommendedConcentration?: string;
  howToUse: string;
  precautions: string;
}

export interface RoutineEntry {
  id: string;
  title: string;
  category: string;
  guidance: string;
  steps: string[];
  tipOrFrequency: string;
}

export interface SafetyEntry {
  id: string;
  title: string;
  category: string;
  guidance: string;
  bulletPoints: string[];
  importantNote: string;
}

export interface BeautyKnowledgeBase {
  products: Product[];
  ingredients: IngredientEntry[];
  routines: RoutineEntry[];
  safetyGuides: SafetyEntry[];
}

export interface CartItem {
  productId: string;
  variantId: string;
  variantLabel: string;
  quantity: number;
}

export interface OrderReceipt {
  orderId: string;
  placedAt: string;
  customerName: string;
  phone: string;
  address: string;
  pinCode: string;
  paymentMethod: 'UPI / Card' | 'Cash on Delivery (COD)';
  items: Array<{
    name: string;
    brand: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
  }>;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}
