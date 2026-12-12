import { KB_PART_URLS, STUDIO_CATEGORY_IMAGES } from '../data/catalog';
import {
  BeautyKnowledgeBase,
  CollectionFilter,
  IngredientEntry,
  Product,
  ProductDepartment,
  RoutineEntry,
  SafetyEntry,
} from '../types/store';

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Extract markdown `- **Key:** Value` fields, including indented multi-line bullets/steps.
 */
function parseSectionFields(block: string): Record<string, string> {
  const fields: Record<string, string> = {};
  const lines = block.split(/\r?\n/);
  let currentKey: string | null = null;
  let buffer: string[] = [];

  const flush = () => {
    if (currentKey) {
      fields[currentKey] = buffer.join('\n').trim();
    }
  };

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(/^- \*\*([^*]+?):\*\*\s*(.*)$/);
    if (match) {
      flush();
      currentKey = match[1].trim();
      buffer = match[2] ? [match[2].trim()] : [];
    } else if (currentKey && line.trim()) {
      buffer.push(line.trim());
    }
  }
  flush();
  return fields;
}

function normalizeDepartmentAndSubCategory(rawCategory: string): {
  department: ProductDepartment;
  subCategory: string;
} {
  const parts = rawCategory.split(/\s*[—–-]\s*/).map((s) => s.trim());
  const main = (parts[0] || '').toLowerCase();
  const sub = parts.slice(1).join(' — ') || parts[0] || 'Daily Care';

  if (main.includes('sun')) {
    return {
      department: 'Sun Protection',
      subCategory: sub.toLowerCase().includes('broad') ? 'Broad-Spectrum Sunscreen' : 'Sunscreen',
    };
  }
  if (main.includes('hair')) {
    if (sub.toLowerCase().includes('shampoo') || sub.toLowerCase().includes('scalp')) {
      return { department: 'Haircare', subCategory: 'Shampoos & Scalp Care' };
    }
    if (sub.toLowerCase().includes('styling') || sub.toLowerCase().includes('protect')) {
      return { department: 'Haircare', subCategory: 'Styling & Heat Protection' };
    }
    return { department: 'Haircare', subCategory: 'Conditioners, Masks & Oils' };
  }
  if (main.includes('body')) {
    return { department: 'Body Care', subCategory: 'Washes & Lotions' };
  }
  if (main.includes('hygiene')) {
    return {
      department: 'Personal Hygiene',
      subCategory: sub.toLowerCase().includes('body')
        ? 'Deodorant & Body Hygiene'
        : 'Hands, Feet & Deodorant',
    };
  }
  if (main.includes('personal care') && sub.toLowerCase().includes('lip')) {
    return { department: 'Skincare', subCategory: 'Eye & Lip Care' };
  }

  // Skincare sub-categories
  const subLower = sub.toLowerCase();
  if (subLower.includes('cleanser')) {
    return { department: 'Skincare', subCategory: 'Facial Cleanser' };
  }
  if (subLower.includes('toner') || subLower.includes('essence')) {
    return { department: 'Skincare', subCategory: 'Toner & Essence' };
  }
  if (subLower.includes('serum')) {
    return { department: 'Skincare', subCategory: 'Treatment Serum' };
  }
  if (subLower.includes('moisturizer')) {
    return { department: 'Skincare', subCategory: 'Moisturizer' };
  }
  if (subLower.includes('eye') || subLower.includes('lip')) {
    return { department: 'Skincare', subCategory: 'Eye & Lip Care' };
  }
  if (subLower.includes('mask') || subLower.includes('exfoliant')) {
    return { department: 'Skincare', subCategory: 'Wash-Off Masks & Exfoliants' };
  }

  return { department: 'Skincare', subCategory: sub };
}

function extractSkinTags(suitableTypes: string): string[] {
  const lower = suitableTypes.toLowerCase();
  const tags: string[] = [];
  if (lower.includes('all skin')) tags.push('All Skin Types');
  if (lower.includes('oily') && !lower.includes('scalp')) tags.push('Oily Skin');
  if (lower.includes('oily') && lower.includes('scalp')) tags.push('Oily Scalp');
  if (lower.includes('acne') || lower.includes('blemish') || lower.includes('congested')) {
    tags.push('Acne-Prone');
  }
  if (lower.includes('dry') && !lower.includes('hair')) tags.push('Dry Skin');
  if (lower.includes('dehydrated')) tags.push('Dehydrated');
  if (lower.includes('sensitive') || lower.includes('reactive') || lower.includes('redness')) {
    tags.push('Sensitive');
  }
  if (lower.includes('combination')) tags.push('Combination');
  if (lower.includes('normal')) tags.push('Normal');
  if (lower.includes('dull') || lower.includes('uneven')) tags.push('Dull & Uneven Tone');
  if (lower.includes('mature')) tags.push('Mature Skin');
  if (lower.includes('curly') || lower.includes('wavy') || lower.includes('coily')) {
    tags.push('Curly & Wavy Hair');
  }
  if (
    lower.includes('damaged') ||
    lower.includes('frizzy') ||
    lower.includes('color-treated') ||
    (lower.includes('dry') && lower.includes('hair'))
  ) {
    tags.push('Dry & Damaged Hair');
  }
  if (lower.includes('fine') || lower.includes('flat')) tags.push('Fine Hair');
  if (lower.includes('lip')) tags.push('Lip Care');
  if (lower.includes('hand') || lower.includes('heel') || lower.includes('underarm')) {
    tags.push('Hands, Feet & Underarms');
  }
  return Array.from(new Set(tags));
}

function deriveCollections(
  docId: string,
  department: ProductDepartment,
  suitableTypes: string,
  ingredientsRaw: string,
  benefits: string
): Exclude<CollectionFilter, 'All'>[] {
  const cols: Exclude<CollectionFilter, 'All'>[] = [];
  const docNum = parseInt(docId.replace(/\D/g, ''), 10) || 999;
  const text = `${suitableTypes} ${ingredientsRaw} ${benefits}`.toLowerCase();

  if (docNum <= 14) {
    cols.push('Flagship Essentials');
  }
  if (
    text.includes('oily') ||
    text.includes('acne') ||
    text.includes('blemish') ||
    text.includes('salicylic') ||
    text.includes('congested') ||
    text.includes('zinc pca')
  ) {
    cols.push('Oily & Acne-Prone');
  }
  if (
    text.includes('ceramide') ||
    text.includes('barrier') ||
    text.includes('flaky') ||
    text.includes('squalane') ||
    text.includes('shea butter') ||
    text.includes('colloidal oatmeal')
  ) {
    cols.push('Dry & Barrier Repair');
  }
  if (
    text.includes('sensitive') ||
    text.includes('reactive') ||
    text.includes('redness') ||
    text.includes('centella') ||
    text.includes('chamomile') ||
    text.includes('panthenol') ||
    text.includes('fragrance-free')
  ) {
    cols.push('Sensitive & Calming');
  }
  if (
    text.includes('vitamin c') ||
    text.includes('ascorb') ||
    text.includes('arbutin') ||
    text.includes('tranexamic') ||
    text.includes('azelaic') ||
    text.includes('lactic') ||
    text.includes('glycolic') ||
    text.includes('brighten') ||
    text.includes('dark spot')
  ) {
    cols.push('Glow & Tone Care');
  }
  if (
    department === 'Haircare' ||
    department === 'Body Care' ||
    department === 'Personal Hygiene'
  ) {
    cols.push('Hair & Body Rituals');
  }

  return Array.from(new Set(cols));
}

function selectStudioImage(
  department: ProductDepartment,
  subCategory: string,
  name: string
): string {
  const nameLower = name.toLowerCase();
  const subLower = subCategory.toLowerCase();

  if (department === 'Sun Protection') return STUDIO_CATEGORY_IMAGES.sunscreen;
  if (department === 'Haircare') return STUDIO_CATEGORY_IMAGES.hair;
  if (department === 'Body Care') return STUDIO_CATEGORY_IMAGES.body;
  if (department === 'Personal Hygiene') return STUDIO_CATEGORY_IMAGES.hygiene;

  if (subLower.includes('eye') || subLower.includes('lip')) {
    return nameLower.includes('lip') ? STUDIO_CATEGORY_IMAGES.lip : STUDIO_CATEGORY_IMAGES.eye;
  }
  if (subLower.includes('serum')) return STUDIO_CATEGORY_IMAGES.serum;
  if (subLower.includes('moisturizer')) return STUDIO_CATEGORY_IMAGES.moisturizer;
  if (subLower.includes('mask')) return STUDIO_CATEGORY_IMAGES.mask;
  if (subLower.includes('toner')) return STUDIO_CATEGORY_IMAGES.toner;
  return STUDIO_CATEGORY_IMAGES.cleanser;
}

function buildPricingAndPack(
  docId: string,
  department: ProductDepartment,
  subCategory: string
): {
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  volume: string;
  variants: { id: string; label: string }[];
} {
  const h = hashString(docId);
  const subLower = subCategory.toLowerCase();
  let basePrice = 599;
  let volume = '50 ml';
  let altVolume = '100 ml';

  if (subLower.includes('serum')) {
    basePrice = 699 + (h % 6) * 100;
    volume = '30 ml';
    altVolume = '50 ml';
  } else if (subLower.includes('sunscreen')) {
    basePrice = 599 + (h % 4) * 100;
    volume = '50 ml';
    altVolume = '80 ml';
  } else if (subLower.includes('moisturizer')) {
    basePrice = 549 + (h % 5) * 100;
    volume = '50 ml';
    altVolume = '100 ml';
  } else if (subLower.includes('cleanser')) {
    basePrice = 399 + (h % 4) * 75;
    volume = '150 ml';
    altVolume = '250 ml';
  } else if (subLower.includes('toner')) {
    basePrice = 449 + (h % 4) * 75;
    volume = '120 ml';
    altVolume = '200 ml';
  } else if (subLower.includes('eye') || subLower.includes('lip')) {
    basePrice = 349 + (h % 4) * 75;
    volume = '15 g';
    altVolume = '30 g';
  } else if (subLower.includes('mask')) {
    basePrice = 499 + (h % 4) * 75;
    volume = '75 g';
    altVolume = '120 g';
  } else if (department === 'Haircare') {
    basePrice = 499 + (h % 5) * 80;
    volume = '200 ml';
    altVolume = '400 ml';
  } else if (department === 'Body Care') {
    basePrice = 399 + (h % 4) * 75;
    volume = '250 ml';
    altVolume = '400 ml';
  } else {
    basePrice = 299 + (h % 4) * 60;
    volume = '50 ml';
    altVolume = '100 ml';
  }

  const price = Math.round(basePrice);
  const hasDiscount = h % 3 !== 0;
  const mrp = hasDiscount ? Math.round((price * (1.12 + (h % 10) * 0.01)) / 10) * 10 : price;
  const rating = Number((4.5 + (h % 5) * 0.1).toFixed(1));
  const docNum = parseInt(docId.replace(/\D/g, ''), 10) || 100;
  const reviewCount = docNum <= 14 ? 420 + (h % 980) : 45 + (h % 380);

  return {
    price,
    mrp,
    rating,
    reviewCount,
    volume,
    variants: [
      { id: `${slugify(volume)}`, label: `${volume} · Standard` },
      { id: `${slugify(altVolume)}`, label: `${altVolume} · Studio Size` },
    ],
  };
}

function parseSteps(raw: string): string[] {
  if (!raw) return [];
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length > 1) {
    return lines.map((l) => l.replace(/^\d+\.\s*/, '').replace(/^-\s*/, '').replace(/\*\*/g, ''));
  }
  // Check inline numbered steps like "1. Gentle gel wash. 2. Niacinamide..."
  const inlineParts = raw.split(/\s+(?=\d+\.\s)/).map((s) => s.replace(/^\d+\.\s*/, '').trim());
  if (inlineParts.length > 1) {
    return inlineParts;
  }
  return [raw];
}

function parseMarkdownKnowledgeBase(allTexts: string[]): BeautyKnowledgeBase {
  const products: Product[] = [];
  const ingredients: IngredientEntry[] = [];
  const routines: RoutineEntry[] = [];
  const safetyGuides: SafetyEntry[] = [];

  const seenIds = new Set<string>();

  for (const text of allTexts) {
    const blocks = text
      .split(/^===$/m)
      .map((b) => b.trim())
      .filter(Boolean);

    for (const block of blocks) {
      const headerMatch = block.match(/^### Document ID: ([A-Z]+-\d+) \| ([^:]+): (.+)$/m);
      if (!headerMatch) continue;

      const docId = headerMatch[1].trim();
      const title = headerMatch[3].trim();
      if (seenIds.has(docId)) continue;
      seenIds.add(docId);

      const fields = parseSectionFields(block);
      const prefix = docId.split('-')[0];

      if (prefix === 'PRD') {
        const rawCategory = fields['Category'] || 'Skincare — Daily Care';
        const { department, subCategory } = normalizeDepartmentAndSubCategory(rawCategory);
        const suitableTypes =
          fields['Suitable Skin/Hair Types'] ||
          fields['Suitable Skin Types'] ||
          fields['Suitable Hair Types'] ||
          'All skin types';
        const ingredientsRaw = fields['Key Ingredients'] || '';
        const keyActives = ingredientsRaw
          .split(/,\s*/)
          .map((s) => s.trim())
          .filter(Boolean);
        const benefits = fields['Benefits'] || 'Everyday cosmetic care formulation.';
        const texture = fields['Texture'] || undefined;
        const howToUse = fields['How to Use'] || 'Apply as directed.';
        const precautions =
          fields['Precautions'] || 'For external cosmetic use only. Patch test before first use.';

        const collections = deriveCollections(
          docId,
          department,
          suitableTypes,
          ingredientsRaw,
          benefits
        );
        const { price, mrp, rating, reviewCount, volume, variants } = buildPricingAndPack(
          docId,
          department,
          subCategory
        );
        const docNum = parseInt(docId.replace(/\D/g, ''), 10) || 999;

        products.push({
          id: docId.toLowerCase(),
          docId,
          slug: `${docId.toLowerCase()}-${slugify(title)}`,
          name: title,
          brand: 'Oréa Clinical Edit',
          category: department,
          subCategory,
          collections,
          price,
          mrp,
          rating,
          reviewCount,
          image: selectStudioImage(department, subCategory, title),
          imageFit: 'cover',
          tagline: benefits,
          description: texture
            ? `${benefits} Texture: ${texture} Designed for ${suitableTypes.toLowerCase()}.`
            : `${benefits} Designed for ${suitableTypes.toLowerCase()}.`,
          texture,
          suitableTypes,
          skinTags: extractSkinTags(suitableTypes),
          keyActives,
          ingredients: ingredientsRaw,
          howToUse,
          precautions,
          volumeOrWeight: volume,
          countryOfOrigin: 'India',
          stockNote: docNum <= 14 ? 'Flagship' : undefined,
          variants,
          reviews: [],
        });
      } else if (prefix === 'ING') {
        ingredients.push({
          id: docId,
          name: title,
          category: fields['Category'] || 'Skincare Ingredient',
          primaryFunctions: fields['Primary Functions'] || '',
          suitableTypes:
            fields['Suitable Skin/Hair Types'] ||
            fields['Suitable Skin Types'] ||
            fields['Suitable Skin & Hair Types'] ||
            'All skin types',
          recommendedConcentration:
            fields['Recommended Concentration / Form'] ||
            fields['Recommended Concentration'] ||
            undefined,
          howToUse: fields['How to Use'] || '',
          precautions: fields['Precautions'] || '',
        });
      } else if (prefix === 'RTN') {
        const rawGuidance =
          fields['Step-by-Step Guidance'] ||
          fields['Step-by-Step Instructions'] ||
          fields['Recommended Layering Order (Thinnest to Thickest)'] ||
          fields['Recommended Layering Order'] ||
          '';
        const tipOrFrequency =
          fields['Key Tip & Frequency'] ||
          [fields['Key Tip'], fields['Frequency']].filter(Boolean).join(' · ') ||
          '';

        routines.push({
          id: docId,
          title,
          category: fields['Category'] || 'Skincare Routine',
          guidance: rawGuidance.replace(/\*\*/g, ''),
          steps: parseSteps(rawGuidance),
          tipOrFrequency,
        });
      } else if (prefix === 'SAF') {
        const rawGuidance =
          fields['Guidance'] ||
          fields['Combinations to Avoid in the Same Routine'] ||
          fields['How to Patch Test a New Cosmetic Product'] ||
          '';
        const importantNote =
          fields['Important Note'] ||
          fields['Safe Everyday Pairings'] ||
          fields['Medical Boundary'] ||
          '';

        const bulletPoints =
          rawGuidance.includes('\n') ? parseSteps(rawGuidance) : [];

        safetyGuides.push({
          id: docId,
          title,
          category: fields['Category'] || 'Safety & Precautions',
          guidance: rawGuidance.replace(/\*\*/g, ''),
          bulletPoints,
          importantNote: importantNote.replace(/\*\*/g, ''),
        });
      }
    }
  }

  // Sort strictly by numeric ID so PRD-001..PRD-014 (Flagship Essentials) always lead
  const byDocNum = (a: string, b: string) =>
    (parseInt(a.replace(/\D/g, ''), 10) || 0) - (parseInt(b.replace(/\D/g, ''), 10) || 0);

  products.sort((a, b) => byDocNum(a.docId, b.docId));
  ingredients.sort((a, b) => byDocNum(a.id, b.id));
  routines.sort((a, b) => byDocNum(a.id, b.id));
  safetyGuides.sort((a, b) => byDocNum(a.id, b.id));

  return { products, ingredients, routines, safetyGuides };
}

let cachedKbPromise: Promise<BeautyKnowledgeBase> | null = null;

export function loadBeautyKnowledgeBase(): Promise<BeautyKnowledgeBase> {
  if (!cachedKbPromise) {
    cachedKbPromise = Promise.all(
      KB_PART_URLS.map(async (url) => {
        const res = await fetch(url);
        if (!res.ok) {
          throw new Error(`Failed to fetch ${url}: ${res.status}`);
        }
        return res.text();
      })
    ).then((texts) => parseMarkdownKnowledgeBase(texts));
  }
  return cachedKbPromise;
}
