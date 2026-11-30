import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes, Link } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { expect, it, vi } from 'vitest';
import { products } from '../../data/mock/products';
import { imageStorage } from '../../features/admin/services/imageStorage';
import { ProductDetails } from '../../pages/shop/ProductDetails';
import { getProductById, getProductForEditing, initializeProducts } from '../../services/catalog/productService';
import { useRecentlyViewedStore } from '../../stores/recentlyViewedStore';
import { convertUsdToRial } from '../../services/currency';
import { useLanguageStore } from '../../stores/languageStore';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

it('records one visit and shows a fallback for an expired product image URL', async () => {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  const expiredUrl = 'blob:http://127.0.0.1:5173/expired';
  const product = { ...products[0], images: [expiredUrl], primaryImage: expiredUrl };
  initializeProducts([product]);
  const addItem = useRecentlyViewedStore.getState().addItem;
  const recordVisit = vi.fn((id: string) => {
    if (recordVisit.mock.calls.length === 1) addItem(id);
  });
  useRecentlyViewedStore.setState({ addItem: recordVisit });

  try {
    await act(async () => {
      root.render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/product/' + product.slug]}>
            <Routes>
              <Route path="/product/:slug" element={<ProductDetails />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>,
      );
    });

    expect(recordVisit).toHaveBeenCalledExactlyOnceWith(product.id);
    expect(container.querySelector('img')?.getAttribute('src')).toBe('/images/site/fallback.svg');
  } finally {
    await act(async () => root.unmount());
    container.remove();
    useRecentlyViewedStore.setState({ addItem, items: [] });
    initializeProducts(products);
  }
});

it('keeps the uploaded image ID in the edit form and resolves it for display', () => {
  const imageId = 'img_saved';
  const preview = 'blob:http://127.0.0.1:5173/current';
  const product = { ...products[0], images: [imageId], primaryImage: imageId };
  initializeProducts([product]);
  const getUrl = vi.spyOn(imageStorage, 'getUrl').mockReturnValue(undefined);

  try {
    expect(getProductById(product.id)?.primaryImage).toBe('/images/site/fallback.svg');
    getUrl.mockReturnValue(preview);
    expect(getProductById(product.id)?.primaryImage).toBe(preview);
    expect(getProductForEditing(product.id)?.images).toEqual([imageId]);
    expect(getProductForEditing(product.id)?.primaryImage).toBe(imageId);
  } finally {
    getUrl.mockRestore();
    initializeProducts(products);
  }
});

it('replaces the default head and removes the canonical when a product is missing', async () => {
  const product = products[0];
  const productUrl = 'https://vyro-shop.ir/product/' + product.slug;
  const fallback = document.createElement('meta');
  fallback.name = 'description';
  fallback.content = 'Storefront default';
  fallback.setAttribute('data-seo-default', '');
  document.head.append(fallback);

  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  initializeProducts([product]);
  const previousLanguage = useLanguageStore.getState().language;
  useLanguageStore.setState({ language: 'fa' });

  try {
    await act(async () => {
      root.render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/product/' + product.slug + '?utm_source=test#details']}>
            <Link to="/product/missing" id="missing-product">Missing product</Link>
            <Routes>
              <Route path="/product/:slug" element={<ProductDetails />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>,
      );
    });

    const descriptions = document.head.querySelectorAll('meta[name="description"]');
    expect(descriptions).toHaveLength(1);
    expect(descriptions[0].getAttribute('content')).toBe(product.description);
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(productUrl);
    expect(document.head.querySelector('link[hreflang="en"]')?.getAttribute('href'))
      .toBe('https://vyro-shop.ir/en/product/' + product.slug);
    expect(document.head.querySelector('meta[property="og:image"]')?.getAttribute('content'))
      .toBe('https://vyro-shop.ir' + product.images[0]);
    const productData = document.querySelector('script[type="application/ld+json"]');
    expect(JSON.parse(productData!.textContent!)).toMatchObject({
      '@type': 'Product',
      url: productUrl,
      sku: product.id,
      offers: {
        '@type': 'Offer',
        url: productUrl,
        price: convertUsdToRial(product.priceUSD),
        priceCurrency: 'IRR',
        availability: 'https://schema.org/InStock',
        hasMerchantReturnPolicy: { '@id': 'https://vyro-shop.ir/returns#policy' },
        shippingDetails: { hasShippingService: { '@id': 'https://vyro-shop.ir/shipping#policy' } },
      },
    });

    initializeProducts([{ ...product, status: 'out-of-stock' }]);
    await act(async () => {
      useLanguageStore.setState({ language: 'en' });
      root.render(
        <HelmetProvider>
          <MemoryRouter key="en" basename="/en/" initialEntries={['/en/product/' + product.slug]}>
            <Link to="/product/missing" id="missing-product">Missing product</Link>
            <Routes>
              <Route path="/product/:slug" element={<ProductDetails />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>,
      );
    });
    const englishUrl = 'https://vyro-shop.ir/en/product/' + product.slug;
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(englishUrl);
    expect(document.head.querySelector('link[hreflang="fa"]')?.getAttribute('href')).toBe(productUrl);
    const englishData = document.querySelector('script[type="application/ld+json"]');
    expect(JSON.parse(englishData!.textContent!).offers).toMatchObject({
      price: product.priceUSD,
      priceCurrency: 'USD',
      availability: 'https://schema.org/OutOfStock',
      url: englishUrl,
    });
    const buyNowButton = [...container.querySelectorAll('button')]
      .find((button) => button.textContent?.trim() === 'Buy Now');
    expect(buyNowButton?.disabled).toBe(true);

    await act(async () => container.querySelector<HTMLAnchorElement>('#missing-product')!.click());
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
    expect(document.querySelector('script[type="application/ld+json"]')).toBeNull();
  } finally {
    await act(async () => root.unmount());
    container.remove();
    fallback.remove();
    useLanguageStore.setState({ language: previousLanguage });
    initializeProducts(products);
    useRecentlyViewedStore.setState({ items: [] });
  }
});
