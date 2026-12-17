import { ROUTES } from './routes.ts';

export const SITE_ORIGIN = 'https://vyro-shop.ir';
export const SITE_NAME = 'وایرو | VYRO';
export const ENGLISH_PREFIX = '/en';
export const SITE_LANGUAGES = ['fa', 'en'] as const;
export type SiteLanguage = (typeof SITE_LANGUAGES)[number];
export const ORGANIZATION_ID = SITE_ORIGIN + '/#organization';
export const SHIPPING_POLICY_ID = SITE_ORIGIN + ROUTES.SHIPPING + '#policy';
export const RETURN_POLICY_ID = SITE_ORIGIN + ROUTES.RETURNS + '#policy';
export const DEFAULT_SOCIAL_IMAGE = '/images/find-your-vibe-bg.jpg';

export const PUBLIC_PAGE_PATHS = [
  ROUTES.HOME,
  ROUTES.SHOP,
  ROUTES.HATS,
  ROUTES.GLASSES,
  ROUTES.HAT_SIZE_GUIDE,
  ROUTES.FRAME_GUIDE,
  ROUTES.STYLE_FINDER,
  ROUTES.SHOPPING_ASSISTANT,
  ROUTES.ABOUT,
  ROUTES.CONTACT,
  ROUTES.FAQ,
  ROUTES.SHIPPING,
  ROUTES.RETURNS,
  ROUTES.PRIVACY,
  ROUTES.TERMS,
];

const privatePaths = new Set<string>([
  ROUTES.ADMIN,
  ROUTES.CART,
  ROUTES.CHECKOUT,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.INVOICE.split('/:')[0],
  ROUTES.LOGIN,
  ROUTES.REGISTER,
  ROUTES.SEARCH,
  ROUTES.WISHLIST,
]);

export function isPrivatePath(pathname: string): boolean {
  return privatePaths.has('/' + pathname.split('/')[1].toLowerCase());
}

export function productPath(slug: string): string {
  return ROUTES.PRODUCT.replace(':slug', () => encodeURIComponent(slug));
}

export function getSiteLanguage(pathname: string): SiteLanguage {
  return pathname === ENGLISH_PREFIX || pathname.startsWith(ENGLISH_PREFIX + '/') ? 'en' : 'fa';
}

export function localizedPath(path: string, language: SiteLanguage): string {
  const localPath = path.replace(/^\/+/, '/');
  return language === 'en' ? ENGLISH_PREFIX + localPath : localPath;
}

export function publicImageUrl(image?: string): string | undefined {
  if (!image) return undefined;

  try {
    const url = new URL(image, SITE_ORIGIN);
    if (url.protocol === 'https:' && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    return undefined;
  }
}
