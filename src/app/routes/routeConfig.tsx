import { lazy } from 'react';
import { loadLayout } from './routes';

const Layout = lazy(loadLayout);
const PageTransition = lazy(() => import('../../components/layout/PageTransition').then(m => ({ default: m.PageTransition })));

export { Layout, PageTransition };
