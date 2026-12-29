import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, Heart, User, LogOut, LayoutDashboard, Sparkles, ShoppingBag, Glasses, Compass, createLucideIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useScrollPosition } from '../../hooks/useScrollPosition';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';
import { useWishlistStore } from '../../stores/wishlistStore';
import { SearchModal } from '../search/SearchModal';
import { LanguageSwitcher } from '../../features/language/components/LanguageSwitcher';
import { ThemeToggle } from '../../features/theme/components/ThemeToggle';
import { useUserSession } from '../../features/account/hooks/useUserSession';
import { logoutUser } from '../../features/account/services/userAuth';
import { useAdminSession } from '../../features/admin/hooks/useAdminSession';
import { useLanguageStore } from '../../stores/languageStore';
import { cn } from '../../lib/utils';
import { t } from '../../lib/i18n';
import { ROUTES } from '../../constants/routes';
import { getSiteName, SETTINGS_UPDATED_EVENT } from '../../services/settings';

const BaseballCap = createLucideIcon('BaseballCap', [
  ['path', { d: 'M3 16v-3a8 8 0 0 1 16 0v3H3Z', key: 'crown' }],
  ['path', { d: 'M3 16h16l3 2c-2 2-6 2-10 0l-3-2', key: 'brim' }],
  ['path', { d: 'M11 5c2 2 3 6 3 11', key: 'seam' }],
]);

const navLinks = [
  { label: 'nav.shop', href: '/shop', icon: ShoppingBag },
  { label: 'nav.hats', href: '/hats', icon: BaseballCap },
  { label: 'nav.glasses', href: '/glasses', icon: Glasses },
  { label: 'nav.styleFinder', href: '/style-finder', icon: Compass },
  { label: 'nav.shoppingAssistant', href: ROUTES.SHOPPING_ASSISTANT, icon: Sparkles },
];

export function Header() {
  const { isScrolled } = useScrollPosition();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { items: wishlistItems } = useWishlistStore();
  const location = useLocation();
  const navigate = useNavigate();
  const language = useLanguageStore((state) => state.language);
  const session = useUserSession();
  const adminSession = useAdminSession();
  const [siteName, setSiteName] = useState(getSiteName);

  useEffect(() => {
    const refreshSiteName = () => setSiteName(getSiteName());
    window.addEventListener(SETTINGS_UPDATED_EVENT, refreshSiteName);
    window.addEventListener('storage', refreshSiteName);
    return () => {
      window.removeEventListener(SETTINGS_UPDATED_EVENT, refreshSiteName);
      window.removeEventListener('storage', refreshSiteName);
    };
  }, []);

  useLockBodyScroll(mobileMenuOpen);

  return (
    <>
      <header
        className={cn(
          'fixed left-0 right-0 top-0 z-40 transition-all duration-300',
          isScrolled ? 'bg-background/95 py-3 shadow-sm backdrop-blur-md' : 'bg-transparent py-5',
          'dark:bg-background/90 dark:backdrop-blur-md'
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-2 sm:px-6 lg:px-8 rtl:max-w-none rtl:ps-2">
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Link to="/" className="text-2xl font-bold tracking-tight text-primary md:text-3xl">
              {siteName}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-full p-2 text-primary hover:bg-black/5 dark:hover:bg-white/10 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
          </div>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-8 lg:flex">
            {navLinks.map(({ label, href, icon: Icon }) => (
              <Link
                key={href}
                to={href}
                className={cn(
                  'relative whitespace-nowrap text-sm font-medium text-primary transition-colors hover:text-text-secondary',
                  href === ROUTES.SHOPPING_ASSISTANT && 'inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5'
                )}
              >
                {href === ROUTES.SHOPPING_ASSISTANT && <Icon size={15} aria-hidden="true" />}
                {t(label, language)}
                {location.pathname === href && (
                  <motion.span
                    layoutId="header-underline"
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary"
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="rounded-full p-2 text-primary hover:bg-black/5 dark:hover:bg-white/10"
              aria-label={t('nav.search', language)}
            >
              <Search size={20} />
            </button>
            <LanguageSwitcher />
            <ThemeToggle className="hidden sm:flex" />
            <Link
              to="/wishlist"
              className="relative hidden rounded-full p-2 text-primary hover:bg-black/5 dark:hover:bg-white/10 sm:block"
              aria-label={t('nav.wishlist', language)}
            >
              <Heart size={20} />
              {wishlistItems.length > 0 && (
                <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[9px] font-bold text-on-accent">
                  {wishlistItems.length}
                </span>
              )}
            </Link>
            {adminSession && (
              <Link
                to="/admin"
                className="hidden rounded-full p-2 text-primary hover:bg-black/5 dark:hover:bg-white/10 min-[400px]:block"
                aria-label={t('nav.admin', language)}
                title={t('nav.admin', language)}
              >
                <LayoutDashboard size={20} />
              </Link>
            )}
            {session ? (
              <div className="flex items-center gap-1">
                <span
                  className="hidden max-w-[10rem] items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium text-primary sm:inline-flex"
                  title={session.username}
                >
                  <User size={16} />
                  <span className="truncate">{session.username}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    logoutUser();
                    navigate('/');
                  }}
                  className="rounded-full p-2 text-primary hover:bg-black/5 dark:hover:bg-white/10"
                  aria-label={t('nav.logout', language)}
                  title={t('nav.logout', language)}
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <Link
                to={ROUTES.LOGIN}
                className="rounded-full p-2 text-primary hover:bg-black/5 dark:hover:bg-white/10"
                aria-label={t('nav.loginOrRegister', language)}
                title={t('nav.loginOrRegister', language)}
              >
                <User size={20} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: language === 'fa' ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: language === 'fa' ? '100%' : '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 start-0 z-50 w-full max-w-sm bg-background shadow-2xl lg:hidden rtl:origin-right"
            >
              <div className="flex items-center justify-between border-b border-border px-6 py-4">
                <Link to="/" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-bold text-primary">
                  {siteName}
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full p-2 text-primary hover:bg-black/5 dark:hover:bg-white/10"
                  aria-label="Close menu"
                >
                  <X size={24} />
                </button>
              </div>
              <nav className="flex flex-col p-6">
                {navLinks.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={href}
                    to={href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'flex items-center gap-3 border-b border-border px-3 py-4 text-base font-medium text-primary transition-colors hover:text-text-secondary',
                      href === ROUTES.SHOPPING_ASSISTANT && 'mt-3 rounded-xl border border-accent/40 bg-accent/10'
                    )}
                  >
                    <Icon size={18} className="shrink-0" aria-hidden="true" />
                    {t(label, language)}
                  </Link>
                ))}
              </nav>
              <div className="absolute bottom-0 left-0 right-0 border-t border-border p-6">
                <div className="flex items-center justify-around">
                  <ThemeToggle
                    className="flex"
                    onClick={() => setMobileMenuOpen(false)}
                  />
                  <Link
                    to="/wishlist"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex flex-col items-center gap-1 text-sm text-primary"
                  >
                    <Heart size={20} />
                    {t('nav.wishlist', language)}
                  </Link>
                  {adminSession && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex flex-col items-center gap-1 text-sm text-primary"
                    >
                      <LayoutDashboard size={20} />
                      {t('nav.admin', language)}
                    </Link>
                  )}
                  {session ? (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        logoutUser();
                        navigate('/');
                      }}
                      className="flex flex-col items-center gap-1 text-sm text-primary"
                    >
                      <LogOut size={20} />
                      {t('nav.logout', language)}
                    </button>
                  ) : (
                    <Link
                      to={ROUTES.LOGIN}
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-full p-2 text-primary hover:bg-black/5 dark:hover:bg-white/10"
                      aria-label={t('nav.loginOrRegister', language)}
                      title={t('nav.loginOrRegister', language)}
                    >
                      <User size={20} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
