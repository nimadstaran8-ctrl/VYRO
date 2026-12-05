import { Suspense, useEffect, useLayoutEffect } from 'react';
import { Routes, Route, useHref, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Layout, PageTransition } from './routes/routeConfig';
import { routeConfig, type RouteConfig } from './routes/routes';
import { useLanguageStore } from '../stores/languageStore';
import { useThemeStore, applyTheme } from '../stores/themeStore';
import { getDirection } from '../lib/i18n';
import { useImageStoreVersion } from '../hooks/useImageStoreVersion';
import { getSiteLanguage, isPrivatePath } from '../constants/seo';
import { ROUTES } from '../constants/routes';

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
}

interface RouteWithChildren extends RouteConfig {
  children?: RouteConfig[];
}

function renderRoutes(routes: RouteWithChildren[], parentPath = '') {
  return routes.map(({ path, Element, children }) => {
    const fullPath = parentPath ? `${parentPath}/${path}` : path;
    
    if (children) {
      return (
        <Route key={path} path={path} element={
          <Suspense fallback={<PageLoader />}>
            <Element />
          </Suspense>
        }>
          {renderRoutes(children, fullPath)}
        </Route>
      );
    }
    
    return (
      <Route
        key={path}
        path={fullPath}
        element={
          path === ROUTES.HOME ? <Element /> : <Suspense fallback={<PageLoader />}>
            <Element />
          </Suspense>
        }
      />
    );
  });
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence initial={location.pathname !== ROUTES.HOME} mode="wait">
      <PageTransition key={location.pathname}>
        <Routes location={location}>
          <Route path="/" element={<Layout />}>
            {renderRoutes(routeConfig as RouteWithChildren[])}
          </Route>
        </Routes>
      </PageTransition>
    </AnimatePresence>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const siteLanguage = getSiteLanguage(useHref('/'));
  const language = useLanguageStore((state) => state.language);
  const direction = getDirection(language);
  const theme = useThemeStore((state) => state.theme);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('home-backdrop-visible', pathname === ROUTES.HOME);
  }, [pathname]);

  // Re-render the tree when local image stores hydrate or change so product
  // and media images resolve as soon as they are available.
  useImageStoreVersion();

  useEffect(() => {
    document.documentElement.dir = direction;
    document.documentElement.lang = language;
  }, [direction, language]);

  useEffect(() => {
    const route = pathname.toLowerCase();
    if (route !== ROUTES.ADMIN && !route.startsWith(ROUTES.ADMIN + '/') && language !== siteLanguage) {
      useLanguageStore.getState().setLanguage(siteLanguage);
    }
  }, [pathname, language, siteLanguage]);

  useEffect(() => {
    applyTheme(theme);
    if (theme === 'system') {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => applyTheme('system');
      media.addEventListener('change', handler);
      return () => media.removeEventListener('change', handler);
    }
  }, [theme]);

  return (
    <>
      {isPrivatePath(pathname) && <meta name="robots" content="noindex" />}
      <AnimatedRoutes />
    </>
  );
}
