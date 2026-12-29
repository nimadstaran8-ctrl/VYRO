import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../../components/product/ProductCard';
import { Button } from '../../components/ui/Button';
import { SEO } from '../../components/ui/SEO';
import { ROUTES } from '../../constants/routes';
import { getShoppingReason, recommendForShoppingRequest } from '../../features/shopping-assistant/recommendations';
import { t } from '../../lib/i18n';
import { getProducts } from '../../services/catalog/productService';
import { useLanguageStore } from '../../stores/languageStore';
import { getSiteName } from '../../services/settings';

const copy = {
  fa: {
    description: 'بگو دنبال چه کلاه یا عینکی هستی تا از بین محصولات موجود وایرو پیشنهاد بگیری.',
    label: 'دنبال چی می‌گردی؟',
    example: 'یه عینک برای صورت گرد می‌خوام که با کلاه مشکی ست بشه.',
    exampleAction: 'امتحان کردن این مثال',
    submit: 'پیشنهاد بده',
    results: 'پیشنهادهای دستیار خرید',
    empty: 'محصول موجودی برای این درخواست پیدا نشد. نوع محصول، رنگ یا کاربردش را جور دیگری بنویس.',
    browse: 'دیدن فروشگاه',
  },
  en: {
    description: 'Describe the hat or sunglasses you’re looking for and get suggestions from VYRO’s in-stock catalog.',
    label: 'What are you looking for?',
    example: 'I want sunglasses for a round face that go with a black hat.',
    exampleAction: 'Try this example',
    submit: 'Find suggestions',
    results: 'Shopping suggestions',
    empty: 'No in-stock products matched this request. Try a different product type, color, or occasion.',
    browse: 'Browse the shop',
  },
};

export function ShoppingAssistant() {
  const language = useLanguageStore((state) => state.language);
  const siteName = getSiteName();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ReturnType<typeof recommendForShoppingRequest>>();
  const labels = {
    ...copy[language],
    description: copy[language].description.replaceAll('VYRO', siteName).replaceAll('وایرو', siteName),
  };
  const title = t('nav.shoppingAssistant', language);

  function recommend(request: string) {
    if (request.trim()) setResults(recommendForShoppingRequest(getProducts(), request));
  }

  return (
    <>
      <SEO title={title} description={labels.description} />
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="rounded-3xl border border-border bg-surface px-5 py-8 shadow-sm sm:px-10 sm:py-12">
          <div className="mx-auto max-w-2xl">
            <div className="mb-4 flex items-center gap-3">
              <span className="rounded-xl bg-accent/15 p-2.5 text-primary">
                <Sparkles size={22} aria-hidden="true" />
              </span>
              <h1 className="text-3xl font-semibold text-primary sm:text-4xl">{title}</h1>
            </div>
            <p className="mb-7 text-text-secondary">{labels.description}</p>
            <form onSubmit={(event) => {
              event.preventDefault();
              recommend(query);
            }}>
              <label htmlFor="shopping-request" className="mb-2 block font-medium text-primary">{labels.label}</label>
              <textarea
                id="shopping-request"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={labels.example}
                maxLength={300}
                rows={3}
                required
                className="block min-h-28 w-full resize-y rounded-xl border border-border bg-background p-3 text-primary outline-none placeholder:text-text-secondary focus:border-accent focus:ring-2 focus:ring-accent/30"
              />
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button type="submit" variant="accent" disabled={!query.trim()}>
                  {labels.submit}
                  <ArrowRight size={16} aria-hidden="true" className="ms-2 rtl:rotate-180" />
                </Button>
                <Button type="button" variant="ghost" onClick={() => {
                  setQuery(labels.example);
                  recommend(labels.example);
                }}>
                  {labels.exampleAction}
                </Button>
              </div>
            </form>
          </div>
        </div>

        <div aria-live="polite">
          {results && (
            <section aria-labelledby="shopping-results" className="mt-10">
              <h2 id="shopping-results" className="mb-4 text-2xl font-semibold text-primary">{labels.results}</h2>
              {results.length ? (
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {results.map(({ product, reasons }) => (
                    <li key={product.id} className="rounded-2xl border border-border bg-surface p-3">
                      <ProductCard key={product.primaryImage} product={product} />
                      <p className="mt-3 border-t border-border pt-3 text-sm text-text-secondary">
                        {reasons.slice(0, 3).map((reason) => getShoppingReason(reason, language)).join(' ')}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-2xl border border-border bg-surface p-5">
                  <p className="text-text-secondary">{labels.empty}</p>
                  <Link to={ROUTES.SHOP} className="mt-3 inline-block font-medium text-primary underline underline-offset-4">
                    {labels.browse}
                  </Link>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </>
  );
}
