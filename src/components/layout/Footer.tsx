import { Link } from 'react-router-dom';
import { Phone, Send } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useLanguageStore } from '../../stores/languageStore';
import { t } from '../../lib/i18n';
import { normalizeFooterPhone } from '../../services/settings';
import { readStorefrontFooter } from '../../services/settings/storefrontFooter';
import { EitaaIcon } from '../ui/EitaaIcon';

const footerLinks = (lang: string) => [
  { label: t('nav.shop', lang as 'fa' | 'en'), href: '/shop' },
  { label: t('nav.about', lang as 'fa' | 'en'), href: '/about' },
  { label: t('nav.contact', lang as 'fa' | 'en'), href: '/contact' },
  { label: t('nav.faq', lang as 'fa' | 'en'), href: '/faq' },
  { label: t('nav.shipping', lang as 'fa' | 'en'), href: '/shipping' },
  { label: t('nav.returns', lang as 'fa' | 'en'), href: '/returns' },
  { label: t('nav.privacy', lang as 'fa' | 'en'), href: '/privacy' },
  { label: t('nav.terms', lang as 'fa' | 'en'), href: '/terms' },
];

function isValidExternalUrl(value: string): boolean {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

interface SocialLinkProps {
  url: string;
  label: string;
  children: ReactNode;
  phone?: boolean;
  className?: string;
}

function SocialLink({ url, label, children, phone = false, className }: SocialLinkProps) {
  const number = phone ? normalizeFooterPhone(url) : null;
  const href = phone ? (number ? `tel:${number}` : null) : (isValidExternalUrl(url) ? url : null);
  const baseClassName = 'flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary dark:focus-visible:ring-offset-surface';

  if (!href) {
    return (
      <span
        className={`${baseClassName} bg-white/10 text-white/40`}
        role="img"
        aria-label={label}
        title={phone ? label : `${label} URL is not configured`}
      >
        {children}
      </span>
    );
  }

  return (
    <a
      href={href}
      target={phone ? undefined : '_blank'}
      rel={phone ? undefined : 'noopener noreferrer'}
      className={`${baseClassName} ${className ?? 'bg-white/10 text-white hover:bg-accent hover:text-on-accent'}`}
      aria-label={label}
    >
      {children}
    </a>
  );
}

export function Footer() {
  const language = useLanguageStore((state) => state.language);
  const links = footerLinks(language);
  const [social, setSocial] = useState({ instagram: '', eitaa: '', telegram: '', phone: '' });

  useEffect(() => {
    let request: AbortController | undefined;

    function refreshFooter() {
      if (document.visibilityState === 'hidden') return;
      request?.abort();
      const current = new AbortController();
      request = current;
      readStorefrontFooter(current.signal).then(settings => {
        if (!current.signal.aborted) setSocial(settings);
      }).catch(() => {});
    }

    refreshFooter();
    document.addEventListener('visibilitychange', refreshFooter);
    window.addEventListener('pageshow', refreshFooter);
    return () => {
      request?.abort();
      document.removeEventListener('visibilitychange', refreshFooter);
      window.removeEventListener('pageshow', refreshFooter);
    };
  }, []);

  return (
    <footer className="bg-primary text-white dark:bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
          <div className="md:col-span-2 lg:col-span-1">
            <Link
              to="/"
              className="inline-block rounded-sm text-3xl font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary dark:focus-visible:ring-offset-surface"
            >
              VYRO
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              {language === 'fa'
                ? 'استایل خود را پیدا کنید. کلاه و عینک‌های ممتاز برای افرادی که استایل را بخشی از هویت خود می‌دانند.'
                : 'Find Your Vibe. Premium hats and sunglasses designed for individuals who see style as part of their identity.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <SocialLink
                url={social.instagram}
                label="Instagram"
                className="bg-gradient-to-br from-[#833ab4] via-[#fd1d1d] to-[#fcb045] text-white"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </SocialLink>
              <SocialLink url={social.eitaa} label="Eitaa" className="bg-[#168de2] text-white">
                <EitaaIcon />
              </SocialLink>
              <SocialLink url={social.telegram} label="Telegram" className="bg-[#229ed9] text-white">
                <Send size={18} />
              </SocialLink>
              <SocialLink
                url={social.phone}
                label={language === 'fa' ? 'تماس تلفنی' : 'Phone call'}
                phone
                className="bg-accent text-on-accent"
              >
                <Phone size={18} aria-hidden="true" />
              </SocialLink>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider">{t('nav.quickLinks', language)}</h3>
            <ul className="mt-4 space-y-2">
              {links.slice(0, 4).map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="inline-block rounded-sm text-sm text-white/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary dark:focus-visible:ring-offset-surface"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider">{t('nav.support', language)}</h3>
            <ul className="mt-4 space-y-2">
              {links.slice(4).map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="inline-block rounded-sm text-sm text-white/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary dark:focus-visible:ring-offset-surface"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-white/50">
            &copy; {new Date().getFullYear()} VYRO. {language === 'fa' ? 'تمام حقوق محفوظ است.' : 'All rights reserved.'}
          </p>
          <p className="text-xs text-white/70">{language === 'fa' ? 'سازنده: نیمادستاران' : 'Creator: Nima Dastaran'}</p>
        </div>
      </div>
    </footer>
  );
}
