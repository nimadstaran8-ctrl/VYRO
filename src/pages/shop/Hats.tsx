import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../../components/ui/SEO';
import { ROUTES } from '../../constants/routes';
import { ProductGrid } from '../../components/product/ProductGrid';
import { getProductsByCategory } from '../../services/catalog/productService';
import { useImageStoreVersion } from '../../hooks/useImageStoreVersion';
import { useLanguageStore } from '../../stores/languageStore';
import { t } from '../../lib/i18n';

export function Hats() {
  const imageVersion = useImageStoreVersion();
  const hats = useMemo(() => {
    void imageVersion; // recompute when the image store hydrates or changes
    return getProductsByCategory('hat');
  }, [imageVersion]);
  const language = useLanguageStore((state) => state.language);

  return (
    <>
      <SEO
        title={language === 'fa' ? 'خرید کلاه کپ، باکت و فدورا' : 'Shop Hats, Caps and Fedoras'}
        description={language === 'fa'
          ? 'کلاه کپ، باکت، فدورا و کلاه بافتنی را در فروشگاه وایرو ببینید و مدل مناسب استایل خود را انتخاب کنید.'
          : "Shop premium hats at VYRO. Caps, bucket hats, fedoras and more."}
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h1 className="text-3xl font-semibold uppercase tracking-wider text-primary md:text-4xl">{t('nav.hats', language)}</h1>
          <p className="mt-3 text-text-secondary">{language === 'fa' ? 'سبک خود را تکمیل کنید' : 'Complete your look'}</p>
          <Link to={ROUTES.HAT_SIZE_GUIDE} className="mt-4 inline-block text-sm font-medium text-primary underline underline-offset-4">
            {language === 'fa' ? 'راهنمای انتخاب سایز کلاه' : 'Hat size guide'}
          </Link>
        </div>
        <ProductGrid products={hats} />
      </div>
    </>
  );
}
