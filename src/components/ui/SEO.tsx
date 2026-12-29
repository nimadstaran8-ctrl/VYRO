import { useLayoutEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useHref, useLocation } from 'react-router-dom';
import {
  DEFAULT_SOCIAL_IMAGE, getSiteLanguage, isPrivatePath, localizedPath,
  publicImageUrl, SITE_LANGUAGES, SITE_NAME, SITE_ORIGIN,
} from '../../constants/seo';

interface SEOProps {
  title: string;
  brandFirst?: boolean;
  description: string;
  image?: string;
  canonicalPath?: string;
  notFound?: boolean;
  structuredData?: Record<string, unknown>;
}

export function SEO({ title, brandFirst, description, image, canonicalPath, notFound, structuredData }: SEOProps) {
  const { pathname } = useLocation();
  const language = getSiteLanguage(useHref('/'));
  const path = canonicalPath ?? (pathname.replace(/\/+$/, '').toLowerCase() || '/');
  const privatePage = isPrivatePath(pathname);
  const canonical = !notFound && !privatePage ? SITE_ORIGIN + localizedPath(path, language) : undefined;
  const homepageBrand = language === 'fa' ? 'وایرو (VYRO)' : 'VYRO';
  const fullTitle = brandFirst ? `${homepageBrand} | ${title}` : `${title} | VYRO`;
  const socialImage = publicImageUrl(image) ?? SITE_ORIGIN + DEFAULT_SOCIAL_IMAGE;

  // React 19 hoists metadata without replacing the initial HTML tags.
  useLayoutEffect(() => {
    const defaults = [...document.head.querySelectorAll('[data-seo-default]')];
    defaults.forEach((tag) => tag.remove());
    return () => document.head.append(...defaults);
  }, []);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:image" content={socialImage} />
      <meta name="twitter:card" content="summary_large_image" />
      {canonical && <meta property="og:url" content={canonical} />}
      {canonical && <link rel="canonical" href={canonical} />}
      {canonical && SITE_LANGUAGES.map((locale) => (
        <link key={locale} rel="alternate" hrefLang={locale} href={SITE_ORIGIN + localizedPath(path, locale)} />
      ))}
      {canonical && <link rel="alternate" hrefLang="x-default" href={SITE_ORIGIN + path} />}
      {notFound && !privatePage && <meta name="robots" content="noindex" />}
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData).replace(/</g, '\\u003c')}
        </script>
      )}
    </Helmet>
  );
}
