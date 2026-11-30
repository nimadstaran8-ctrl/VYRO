import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../../components/ui/SEO';
import { ROUTES } from '../../constants/routes';
import { ProductGrid } from '../../components/product/ProductGrid';
import { getProductsByCategory } from '../../services/catalog/productService';
import { useImageStoreVersion } from '../../hooks/useImageStoreVersion';
import { useLanguageStore } from '../../stores/languageStore';
import { t } from '../../lib/i18n';

export function Glasses() {
  const imageVersion = useImageStoreVersion();
  const glasses = useMemo(() => {
    void imageVersion; // recompute when the image store hydrates or changes
    return getProductsByCategory('glasses');
  }, [imageVersion]);
  const language = useLanguageStore((state) => state.language);

  return (
    <>
      <SEO
        title={language === 'fa' ? 'خرید عینک آفتابی و فریم عینک' : 'Shop Sunglasses and Frames'}
        description={language === 'fa'
          ? 'عینک آفتابی خلبانی، ورزشی و ویفرر و مدل‌های مختلف فریم عینک را در فروشگاه وایرو ببینید.'
          : "Shop premium glasses and sunglasses at VYRO."}
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h1 className="text-3xl font-semibold uppercase tracking-wider text-primary md:text-4xl">{t('nav.glasses', language)}</h1>
          <p className="mt-3 text-text-secondary">{language === 'fa' ? 'عینک‌هایی که استایل شما را کامل می‌کنند' : 'Eyewear to complete your look'}</p>
          <Link to={ROUTES.FRAME_GUIDE} className="mt-4 inline-block text-sm font-medium text-primary underline underline-offset-4">
            {language === 'fa' ? 'راهنمای انتخاب فریم بر اساس فرم صورت' : 'Frame guide by face shape'}
          </Link>
        </div>
        <ProductGrid products={glasses} />
      </div>
    </>
  );
}
