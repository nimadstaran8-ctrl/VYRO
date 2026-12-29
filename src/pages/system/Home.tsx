import { Link } from 'react-router-dom';
import { SEO } from '../../components/ui/SEO';
import { Button } from '../../components/ui/Button';
import { ProductGrid } from '../../components/product/ProductGrid';
import { getFeaturedProducts } from '../../services/catalog/productService';
import { useLanguageStore } from '../../stores/languageStore';
import { t } from '../../lib/i18n';
import { DEFAULT_SOCIAL_IMAGE } from '../../constants/seo';
import { ROUTES } from '../../constants/routes';
import { getSiteName } from '../../services/settings';

export function Home() {
  const featured = getFeaturedProducts(4);
  const language = useLanguageStore((state) => state.language);
  const siteName = getSiteName();

  const heroText = language === 'fa' 
    ? { title: 'استایل خود را پیدا کن', subtitle: 'کلاه و عینک‌هایی طراحی شده برای استایل شما' }
    : { title: 'Find Your Vibe.', subtitle: 'Hats and glasses made for your style.' };

  const styleAssistantText = language === 'fa'
    ? { label: 'مشاور استایل', title: 'چه عینکی به فرم صورتم میاد؟', description: 'فرم صورتت رو انتخاب کن و فریم‌های موجودی که بهت میاد رو ببین.', action: 'پیدا کردن فریم' }
    : { label: 'Style assistant', title: 'Which glasses suit my face shape?', description: `Choose your face shape to discover frames available from ${siteName}.`, action: 'Find my frames' };

  return (
    <>
      <SEO
        brandFirst
        title={language === 'fa' ? 'فروشگاه کلاه و عینک آفتابی' : 'Hats, Caps and Sunglasses'}
        description={language === 'fa'
          ? 'وایرو (VYRO) فروشگاه آنلاین کلاه و عینک آفتابی است. مدل‌های کلاه کپ، کلاه باکت، عینک آفتابی و فریم عینک را ببینید.'
          : 'Browse caps, bucket hats, sunglasses, and frames at VYRO and find a style that suits you.'}
      />

      <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black">
        <div className="absolute inset-0">
          <picture className="block h-full">
            <source
              media="(max-width: 639px) and (max-aspect-ratio: 4/5)"
              type="image/webp"
              srcSet="/images/find-your-vibe-bg-mobile.webp"
            />
            <source type="image/webp" srcSet="/images/find-your-vibe-bg.webp" />
            <img
              src={DEFAULT_SOCIAL_IMAGE}
              alt=""
              fetchPriority="high"
              className="h-full! w-full object-cover object-left sm:object-center"
            />
          </picture>
          <div className="absolute inset-0 bg-black/55" />
        </div>

        <div className="relative z-10 mx-auto max-w-5xl px-4 py-32 text-center sm:px-6 lg:px-8">
          <p className="mb-3 text-sm font-semibold tracking-widest text-white">
            <bdi lang={language}>{siteName}</bdi>
          </p>
          <h1
            className="text-5xl font-semibold uppercase tracking-tight text-white sm:text-7xl md:text-8xl"
          >
            {heroText.title}
          </h1>
          <p
            className="mx-auto mt-6 max-w-md text-lg text-white/80 sm:text-xl"
          >
            {heroText.subtitle}
          </p>
          <div
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:flex-wrap"
          >
            <Button variant="accent" size="lg" asChild>
              <Link to="/shop">{t('common.browseAll', language)}</Link>
            </Button>
            <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-black" asChild>
              <Link to="/style-finder">{t('nav.styleFinder', language)}</Link>
            </Button>
            <Button variant="outline" size="lg" className="border-white bg-white/15 text-white hover:bg-white hover:text-black" asChild>
              <Link to={ROUTES.SHOPPING_ASSISTANT}>{t('nav.shoppingAssistant', language)}</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
            {language === 'fa' ? 'محصولات منتخب' : 'Selected pieces'}
          </p>
          <h2 className="mt-3 text-3xl font-semibold uppercase tracking-wider text-primary md:text-4xl">
            {language === 'fa' ? 'ویژه' : 'Featured'}
          </h2>
        </div>
        <ProductGrid products={featured} />
      </section>

      <section className="bg-white dark:bg-surface py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">{styleAssistantText.label}</p>
          <h2 className="mt-3 text-3xl font-semibold uppercase tracking-wider text-primary md:text-4xl">
            {styleAssistantText.title}
          </h2>
          <p className="mx-auto mt-4 max-w-md text-text-secondary">
            {styleAssistantText.description}
          </p>
          <Button variant="accent" size="lg" className="mt-8" asChild>
            <Link to="/style-finder">{styleAssistantText.action}</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
