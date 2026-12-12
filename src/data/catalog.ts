import editorialAtelierImg from '../assets/images/editorial_atelier_ingredients_1794801511963.jpg';
import heroBeautyImg from '../assets/images/hero_beauty_editorial_1794801507719.jpg';
import productEyeImg from '../assets/images/product_kajal_eyeliner_1794801511061.jpg';
import productHairImg from '../assets/images/product_hair_elixir_1794801510376.jpg';
import productLipImg from '../assets/images/product_matte_lipstick_1794801509147.jpg';
import productMoisturizerImg from '../assets/images/product_hydra_moisturizer_1794801509147.jpg';
import productBottleImg from '../assets/images/product_oud_perfume_1794801509099.jpg';
import productSerumImg from '../assets/images/product_vitamin_c_serum_1794801508453.jpg';
import productSunscreenImg from '../assets/images/product_tinted_sunscreen_1794801510469.jpg';
import { CategoryFilter, CollectionFilter } from '../types/store';

export const HERO_IMAGE = heroBeautyImg;
export const EDITORIAL_CRAFT_IMAGE = editorialAtelierImg;

export const STUDIO_CATEGORY_IMAGES = {
  serum: productSerumImg,
  moisturizer: productMoisturizerImg,
  sunscreen: productSunscreenImg,
  hair: productHairImg,
  cleanser: productBottleImg,
  toner: productSerumImg,
  mask: editorialAtelierImg,
  lip: productLipImg,
  eye: productEyeImg,
  body: heroBeautyImg,
  hygiene: productMoisturizerImg,
};

export const DEPARTMENTS: CategoryFilter[] = [
  'All',
  'Skincare',
  'Sun Protection',
  'Haircare',
  'Body Care',
  'Personal Hygiene',
];

export interface CollectionMeta {
  id: Exclude<CollectionFilter, 'All'>;
  title: string;
  subtitle: string;
}

export const CURATED_COLLECTIONS: CollectionMeta[] = [
  {
    id: 'Flagship Essentials',
    title: 'Flagship Essentials',
    subtitle: 'Core daily cleansers, serums, barrier creams, SPF 50, hair & lip staples',
  },
  {
    id: 'Oily & Acne-Prone',
    title: 'Oily & Acne-Prone',
    subtitle: 'Oil-free gels, 2% salicylic washes, niacinamide + zinc & clarifying shampoos',
  },
  {
    id: 'Dry & Barrier Repair',
    title: 'Dry & Barrier Repair',
    subtitle: 'Ceramides, squalane, colloidal oat & rich creams for compromised moisture barriers',
  },
  {
    id: 'Sensitive & Calming',
    title: 'Sensitive & Calming',
    subtitle: 'Fragrance-free cica, panthenol, chamomile, PHA & gentle mineral sun protection',
  },
  {
    id: 'Glow & Tone Care',
    title: 'Glow & Tone Care',
    subtitle: 'Vitamin C, alpha arbutin, tranexamic acid, azelaic acid & lactic exfoliants',
  },
  {
    id: 'Hair & Body Rituals',
    title: 'Hair & Body Rituals',
    subtitle: 'Sulfate-free washes, repair masks, urea body lotions & gentle aluminum-free care',
  },
];

export const KB_PART_URLS = [
  '/assets/aistudio/beauty_part_1_7992a50e.md',
  '/assets/aistudio/beauty_part_2_38160f80.md',
  '/assets/aistudio/beauty_part_3_88932e3a.md',
  '/assets/aistudio/beauty_part_4_debfc1b7.md',
  '/assets/aistudio/beauty_part_5_7358812b.md',
  '/assets/aistudio/beauty_part_6_f5ed605d.md',
  '/assets/aistudio/beauty_part_7_fc7e2dba.md',
];

export const formatINR = (amount: number): string => {
  return `₹${amount.toLocaleString('en-IN')}`;
};
