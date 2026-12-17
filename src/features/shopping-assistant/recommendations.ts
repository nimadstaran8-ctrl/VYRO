import { getProductName } from '../../services/catalog/productName';
import type { Category, Color, Product, Style } from '../../types';
import { faceShapeFrames } from '../style-finder/services/faceShapeFrames';
import { matchesOccasion } from '../style-finder/services/recommendationEngine';
import type { Occasion } from '../style-finder/types';

const categories: Record<Category, string> = {
  glasses: 'عینک|عینک افتابی|sunglasses|glasses',
  hat: 'کلاه|کپ|hat|hats|cap|caps',
};

const colors: Record<Color, string> = {
  Black: 'مشکی|سیاه|black',
  White: 'سفید|white',
  Brown: 'قهوه ای|قهوهای|brown',
  Beige: 'بژ|کرم|beige|cream',
  Green: 'سبز|green',
  Blue: 'ابی|سرمه ای|blue|navy',
  Gold: 'طلایی|gold|golden',
};

const styles: Record<Style, string> = {
  Street: 'خیابانی|استریت|streetwear|street',
  Minimal: 'مینیمال|ساده|minimal|minimalist',
  Classic: 'کلاسیک|classic',
  Sport: 'ورزشی|اسپرت|sport|sporty',
  Luxury: 'لوکس|luxury',
  Casual: 'کژوال|casual',
};

const occasions: Record<Occasion, string> = {
  everyday: 'روزمره|everyday|daily',
  travel: 'مسافرت|سفر|travel|trip',
  outdoor: 'فضای باز|طبیعت گردی|کوهنوردی|outdoors|hiking',
  special: 'مهمانی|مهمونی|عروسی|مراسم|party|wedding',
};

const faceShapes = {
  round: 'گرد|round',
  square: 'مربعی|مربع|چهارگوش|square',
  oval: 'بیضی|oval',
  heart: 'قلبی|قلب|heart(?: shaped)?',
};

const frames: Record<string, string> = {
  wayfarer: 'ویفرر|وی فارر|wayfarer',
  rectangular: 'مستطیلی|مستطیل|rectangular|rectangle',
  square: 'مربعی|مربع|square',
  clubmaster: 'کلاب مستر|کلابمستر|clubmaster',
  round: 'گرد|round',
  oval: 'بیضی|oval',
  aviator: 'خلبانی|اویاتور|aviator',
};

const textReasons = {
  face: { fa: 'فرم فریم با شکل صورتت هم‌خوان است.', en: 'The frame shape suits the face shape you described.' },
  frame: { fa: 'فرم فریم همان مدلی است که خواستی.', en: 'The frame matches the shape you asked for.' },
  color: { fa: 'رنگش با بخشی از توضیحت هم‌خوان است.', en: 'Its color matches one you mentioned.' },
  style: { fa: 'استایلش با سلیقه‌ای که گفتی هماهنگ است.', en: 'Its style matches your request.' },
  occasion: { fa: 'برای کاربردی که گفتی مناسب است.', en: 'It suits the occasion you described.' },
  name: { fa: 'نام محصول با عبارتی که نوشتی هم‌خوان است.', en: 'The product name matches a term you entered.' },
  category: { fa: 'در دسته‌ای است که دنبالش می‌گردی.', en: 'It belongs to the category you asked for.' },
};

export type ShoppingReason = keyof typeof textReasons;

export function getShoppingReason(reason: ShoppingReason, language: 'fa' | 'en') {
  return textReasons[reason][language];
}

function normalize(text: string): string {
  return text.toLowerCase()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function termPattern(terms: string): RegExp {
  return new RegExp(`(?:^| )(?:${terms})(?= |$)`);
}

function matchingKeys<Key extends string>(text: string, terms: Record<Key, string>): Key[] {
  return (Object.keys(terms) as Key[]).filter((key) => termPattern(terms[key]).test(text));
}

export function recommendForShoppingRequest(products: Product[], request: string) {
  const query = normalize(request);
  const requestedFace = matchingKeys(query, {
    round: facePhrase(faceShapes.round),
    square: facePhrase(faceShapes.square),
    oval: facePhrase(faceShapes.oval),
    heart: facePhrase(faceShapes.heart),
  })[0];
  const queryWithoutFace = requestedFace
    ? query.replace(termPattern(facePhrase(faceShapes[requestedFace])), ' ').trim()
    : query;

  const requestedFrames = matchingKeys(queryWithoutFace, frames);
  const requestedColors = matchingKeys(query, colors);
  const requestedStyles = matchingKeys(query, styles);
  const requestedOccasions = matchingKeys(query, occasions);
  const glassesIndex = query.search(termPattern(categories.glasses));
  const hatIndex = query.search(termPattern(categories.hat));
  const asksForBoth = glassesIndex >= 0 && hatIndex >= 0
    && termPattern('هر دو|ست کلاه و عینک|ست عینک و کلاه|کلاه و عینک|عینک و کلاه|both|hat and glasses|glasses and hat').test(query);
  const category: Category | undefined = asksForBoth
    ? undefined
    : getRequestedCategory(glassesIndex, hatIndex, Boolean(requestedFace || requestedFrames.length));

  return products
    .flatMap((product) => {
      if (product.status === 'draft' || product.status === 'out-of-stock'
        || !(product.stock > 0) || !Number.isFinite(product.priceUSD) || product.priceUSD <= 0
        || (category && product.category !== category)) return [];

      const tags = normalize(product.tags.join(' '));
      const catalogFrames = product.category === 'glasses' ? matchingKeys(tags, frames) : [];
      const faceRanks = requestedFace ? faceShapeFrames[requestedFace] : [];
      const faceRank = faceRanks.findIndex((frame) => catalogFrames.includes(frame));
      const checksFace = requestedFace && product.category === 'glasses';
      const checksFrame = requestedFrames.length > 0 && product.category === 'glasses';
      const frameMatch = requestedFrames.some((frame) => catalogFrames.includes(frame));
      const colorMatch = product.colors.some((color) => requestedColors.includes(color));
      const styleMatch = requestedStyles.includes(product.style);
      const occasionMatch = requestedOccasions.some((occasion) => matchesOccasion(product, occasion));
      if ((checksFace && faceRank < 0) || (checksFrame && !frameMatch)) return [];
      if ((requestedColors.length && !colorMatch) || (requestedStyles.length && !styleMatch)
        || (requestedOccasions.length && !occasionMatch)) return [];

      const names = [product.name, getProductName(product, 'fa')].map(normalize);
      const nameMatch = names.some((name) => name && ` ${query} `.includes(` ${name} `));
      const reasons: ShoppingReason[] = [];
      if (faceRank >= 0) reasons.push('face');
      if (frameMatch) reasons.push('frame');
      if (colorMatch) reasons.push('color');
      if (styleMatch) reasons.push('style');
      if (occasionMatch) reasons.push('occasion');
      if (nameMatch) reasons.push('name');
      if (!reasons.length && (category || asksForBoth)) reasons.push('category');
      if (!reasons.length) return [];

      return [{ product, reasons, faceRank: faceRank < 0 ? Infinity : faceRank }];
    })
    .sort((a, b) => b.reasons.length - a.reasons.length
      || a.faceRank - b.faceRank
      || b.product.rating - a.product.rating)
    .slice(0, 3);
}

function facePhrase(shape: string): string {
  return `(?:صورت|چهره|فرم صورت)(?: من|م)? (?:${shape})|(?:${shape}) face`;
}

function getRequestedCategory(glassesIndex: number, hatIndex: number, suggestsGlasses: boolean): Category | undefined {
  if (hatIndex >= 0 && (glassesIndex < 0 || hatIndex < glassesIndex)) return 'hat';
  if (glassesIndex >= 0 || suggestsGlasses) return 'glasses';
}
