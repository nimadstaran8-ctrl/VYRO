import { lazy, createElement } from 'react';
import { ROUTES } from '../../constants/routes';
import { ProtectedAdminRoute } from '../../components/layout/ProtectedAdminRoute';
import { RequireAuth } from '../../components/layout/RequireAuth';

export const loadHome = () => import('../../pages/system/Home').then(m => ({ default: m.Home }));
export const loadLayout = () => import('../../components/layout/Layout').then(m => ({ default: m.Layout }));
const Home = lazy(loadHome);
const Shop = lazy(() => import('../../pages/shop/Shop').then(m => ({ default: m.Shop })));
const Hats = lazy(() => import('../../pages/shop/Hats').then(m => ({ default: m.Hats })));
const Glasses = lazy(() => import('../../pages/shop/Glasses').then(m => ({ default: m.Glasses })));
const HatSizeGuide = lazy(() => import('../../pages/info/BuyingGuides').then(m => ({ default: m.HatSizeGuide })));
const FrameGuide = lazy(() => import('../../pages/info/BuyingGuides').then(m => ({ default: m.FrameGuide })));
const ProductDetails = lazy(() => import('../../pages/shop/ProductDetails').then(m => ({ default: m.ProductDetails })));
const StyleFinder = lazy(() => import('../../pages/shop/StyleFinder').then(m => ({ default: m.StyleFinder })));
const ShoppingAssistant = lazy(() => import('../../pages/shop/ShoppingAssistant').then(m => ({ default: m.ShoppingAssistant })));
const Wishlist = lazy(() => import('../../pages/shop/Wishlist').then(m => ({ default: m.Wishlist })));
const Cart = lazy(() => import('../../pages/shop/Cart').then(m => ({ default: m.Cart })));
const Checkout = lazy(() => import('../../pages/shop/Checkout').then(m => ({ default: m.Checkout })));
const Invoice = lazy(() => import('../../pages/shop/Invoice').then(m => ({ default: m.Invoice })));
const SearchResults = lazy(() => import('../../pages/shop/SearchResults').then(m => ({ default: m.SearchResults })));
const About = lazy(() => import('../../pages/info/About').then(m => ({ default: m.About })));
const Contact = lazy(() => import('../../pages/info/Contact').then(m => ({ default: m.Contact })));
const FAQ = lazy(() => import('../../pages/info/FAQ').then(m => ({ default: m.FAQ })));
const Shipping = lazy(() => import('../../pages/info/Shipping').then(m => ({ default: m.Shipping })));
const Returns = lazy(() => import('../../pages/info/Returns').then(m => ({ default: m.Returns })));
const Privacy = lazy(() => import('../../pages/info/Privacy').then(m => ({ default: m.Privacy })));
const Terms = lazy(() => import('../../pages/info/Terms').then(m => ({ default: m.Terms })));
const NotFound = lazy(() => import('../../pages/system/NotFound').then(m => ({ default: m.NotFound })));
const Login = lazy(() => import('../../pages/account/Login').then(m => ({ default: m.Login })));
const Register = lazy(() => import('../../pages/account/Register').then(m => ({ default: m.Register })));
const ForgotPassword = lazy(() => import('../../pages/account/ForgotPassword').then(m => ({ default: m.ForgotPassword })));

const AdminLayout = lazy(() => import('../../components/layout/AdminLayout').then(m => ({ default: m.AdminLayout })));
const AdminLogin = lazy(() => import('../../pages/admin/AdminLogin').then(m => ({ default: m.AdminLogin })));
const AdminDashboard = lazy(() => import('../../pages/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const AdminProducts = lazy(() => import('../../pages/admin/AdminProducts').then(m => ({ default: m.AdminProducts })));
const AdminProductCreate = lazy(() => import('../../pages/admin/AdminProductCreate').then(m => ({ default: m.AdminProductCreate })));
const AdminProductEdit = lazy(() => import('../../pages/admin/AdminProductEdit').then(m => ({ default: m.AdminProductEdit })));
const AdminMediaLibrary = lazy(() => import('../../pages/admin/AdminMediaLibrary').then(m => ({ default: m.AdminMediaLibrary })));
const AdminCategories = lazy(() => import('../../pages/admin/AdminCategories').then(m => ({ default: m.AdminCategories })));
const AdminOrders = lazy(() => import('../../pages/admin/AdminOrders').then(m => ({ default: m.AdminOrders })));
const AdminOrderDetail = lazy(() => import('../../pages/admin/AdminOrderDetail').then(m => ({ default: m.AdminOrderDetail })));
const AdminCustomers = lazy(() => import('../../pages/admin/AdminCustomers').then(m => ({ default: m.AdminCustomers })));
const AdminCustomerDetail = lazy(() => import('../../pages/admin/AdminCustomerDetail').then(m => ({ default: m.AdminCustomerDetail })));
const AdminHomepage = lazy(() => import('../../pages/admin/AdminHomepage').then(m => ({ default: m.AdminHomepage })));
const AdminSettings = lazy(() => import('../../pages/admin/AdminSettings').then(m => ({ default: m.AdminSettings })));
const AdminFooterSocial = lazy(() => import('../../pages/admin/AdminFooterSocial').then(m => ({ default: m.AdminFooterSocial })));
const AdminLogs = lazy(() => import('../../pages/admin/AdminLogs').then(m => ({ default: m.AdminLogs })));

export interface RouteConfig {
  path: string;
  Element: React.ComponentType;
  children?: RouteConfig[];
}

/** Client-side auth gate for admin pages (UI-level only, not a security boundary). */
function guard(Page: React.ComponentType): React.ComponentType {
  return function GuardedPage() {
    return createElement(
      ProtectedAdminRoute,
      null,
      createElement(Page)
    );
  };
}

/** Sign-in gate for checkout and invoices. */
function userGuard(Page: React.ComponentType): React.ComponentType {
  return function UserGuardedPage() {
    return createElement(
      RequireAuth,
      null,
      createElement(Page)
    );
  };
}

export const routeConfig: RouteConfig[] = [
  { path: ROUTES.HOME, Element: Home },
  { path: ROUTES.SHOP, Element: Shop },
  { path: ROUTES.HATS, Element: Hats },
  { path: ROUTES.GLASSES, Element: Glasses },
  { path: ROUTES.HAT_SIZE_GUIDE, Element: HatSizeGuide },
  { path: ROUTES.FRAME_GUIDE, Element: FrameGuide },
  { path: ROUTES.PRODUCT, Element: ProductDetails },
  { path: ROUTES.STYLE_FINDER, Element: StyleFinder },
  { path: ROUTES.SHOPPING_ASSISTANT, Element: ShoppingAssistant },
  { path: ROUTES.WISHLIST, Element: Wishlist },
  { path: ROUTES.CART, Element: Cart },
  { path: ROUTES.CHECKOUT, Element: userGuard(Checkout) },
  { path: ROUTES.INVOICE, Element: userGuard(Invoice) },
  { path: ROUTES.SEARCH, Element: SearchResults },
  { path: ROUTES.ABOUT, Element: About },
  { path: ROUTES.CONTACT, Element: Contact },
  { path: ROUTES.FAQ, Element: FAQ },
  { path: ROUTES.SHIPPING, Element: Shipping },
  { path: ROUTES.RETURNS, Element: Returns },
  { path: ROUTES.PRIVACY, Element: Privacy },
  { path: ROUTES.TERMS, Element: Terms },
  { path: ROUTES.LOGIN, Element: Login },
  { path: ROUTES.REGISTER, Element: Register },
  { path: ROUTES.FORGOT_PASSWORD, Element: ForgotPassword },
  { path: ROUTES.ADMIN_LOGIN, Element: AdminLogin },
  {
    path: ROUTES.ADMIN,
    Element: AdminLayout,
    children: [
      { path: '', Element: guard(AdminDashboard) },
      { path: 'products', Element: guard(AdminProducts) },
      { path: 'products/new', Element: guard(AdminProductCreate) },
      { path: 'products/:id/edit', Element: guard(AdminProductEdit) },
      { path: 'media', Element: guard(AdminMediaLibrary) },
      { path: 'categories', Element: guard(AdminCategories) },
      { path: 'orders', Element: guard(AdminOrders) },
      { path: 'orders/:id', Element: guard(AdminOrderDetail) },
      { path: 'users', Element: guard(AdminCustomers) },
      { path: 'users/:id', Element: guard(AdminCustomerDetail) },
      { path: 'customers', Element: guard(AdminCustomers) },
      { path: 'customers/:id', Element: guard(AdminCustomerDetail) },
      { path: 'homepage', Element: guard(AdminHomepage) },
      { path: 'settings', Element: guard(AdminSettings) },
      { path: 'footer-social', Element: guard(AdminFooterSocial) },
      { path: 'logs', Element: guard(AdminLogs) },
    ],
  },
  { path: ROUTES.NOT_FOUND, Element: NotFound },
];
