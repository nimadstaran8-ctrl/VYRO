import { Globe } from 'lucide-react';
import { useHref, useLocation } from 'react-router-dom';
import { getSiteLanguage, localizedPath } from '../../../constants/seo';

export function LanguageSwitcher() {
  const { pathname, search, hash } = useLocation();
  const language = getSiteLanguage(useHref('/'));
  const other = language === 'en' ? 'fa' : 'en';
  const label = other === 'fa' ? 'تغییر به فارسی' : 'Switch to English';

  return (
    <a
      href={localizedPath(pathname, other) + search + hash}
      hrefLang={other}
      className="inline-flex items-center rounded-full p-2 text-primary hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
      aria-label={label}
      title={label}
    >
      <Globe className="h-5 w-5" aria-hidden="true" />
    </a>
  );
}
