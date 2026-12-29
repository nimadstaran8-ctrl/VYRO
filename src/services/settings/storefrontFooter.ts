import { SOCIAL_LINKS } from '../../constants/socialLinks';
import type { SocialSettings } from './settingsService';

const endpoint = '/api/storefront-footer';
export const defaultFooter: SocialSettings = { ...SOCIAL_LINKS, phone: '' };

export function readStorefrontFooter(signal?: AbortSignal): Promise<SocialSettings> {
  return requestFooter({ signal });
}

export async function saveStorefrontFooter(footer: SocialSettings, password: string): Promise<SocialSettings> {
  if (import.meta.env.PROD && location.protocol !== 'https:') throw new Error('unavailable');
  const credentials = new TextEncoder().encode(`owner:${password}`);
  const headers = {
    Authorization: `Basic ${btoa(String.fromCharCode(...credentials))}`,
    'Content-Type': 'application/json',
  };

  try {
    return await requestFooter({
      method: 'PUT',
      headers,
      body: JSON.stringify(footer),
    });
  } catch (error) {
    // Older VPS releases still validate the former TikTok key. Retry once with
    // that wire format while the server is being upgraded to the Eitaa schema.
    if (!(error instanceof Error) || error.message !== 'unavailable') throw error;
    return requestFooter({
      method: 'PUT',
      headers,
      body: JSON.stringify({
        instagram: footer.instagram,
        tiktok: footer.eitaa,
        telegram: footer.telegram,
        phone: footer.phone,
      }),
    });
  }
}

async function requestFooter(options: RequestInit): Promise<SocialSettings> {
  const response = await fetch(endpoint, { ...options, cache: 'no-store' });
  if (response.status === 401) throw new Error('unauthorized');
  if (!response.ok) throw new Error('unavailable');
  const data: Partial<SocialSettings> = await response.json();
  const legacyEitaa = typeof (data as { tiktok?: unknown }).tiktok === 'string'
    ? (data as { tiktok: string }).tiktok
    : undefined;
  const publishedEitaa = typeof data.eitaa === 'string' ? data.eitaa : legacyEitaa;
  return {
    instagram: typeof data.instagram === 'string' ? data.instagram : defaultFooter.instagram,
    eitaa: publishedEitaa === 'https://eitaa.com/FreakConfig' ? defaultFooter.eitaa : publishedEitaa ?? defaultFooter.eitaa,
    telegram: typeof data.telegram === 'string' ? data.telegram : defaultFooter.telegram,
    phone: typeof data.phone === 'string' ? data.phone : defaultFooter.phone,
  };
}
