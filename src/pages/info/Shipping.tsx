import { SEO } from '../../components/ui/SEO';
import { getSiteName } from '../../services/settings';
import { useLanguageStore } from '../../stores/languageStore';
import { t } from '../../lib/i18n';
import { ORGANIZATION_ID, SHIPPING_POLICY_ID, SITE_ORIGIN } from '../../constants/seo';
import { FREE_SHIPPING_THRESHOLD_USD, STANDARD_SHIPPING_USD } from '../../constants/shipping';

const iran = { '@type': 'DefinedRegion', addressCountry: 'IR' };
const standardShipping = {
  '@type': 'ShippingConditions',
  shippingDestination: iran,
};

export function Shipping() {
  const language = useLanguageStore((state) => state.language);

  return (
    <>
      <SEO
        title={t('nav.shipping', language)}
        description={language === 'fa'
          ? 'زمان و هزینهٔ ارسال سفارش‌های وایرو و شرایط تحویل را بررسی کنید.'
          : "VYRO shipping information. Delivery times, rates, and policies."}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'OnlineStore',
          '@id': ORGANIZATION_ID,
          name: getSiteName(),
          url: SITE_ORIGIN + '/',
          hasShippingService: {
            '@type': 'ShippingService',
            '@id': SHIPPING_POLICY_ID,
            name: 'Standard shipping',
            shippingConditions: [
              {
                ...standardShipping,
                orderValue: { '@type': 'MonetaryAmount', maxValue: FREE_SHIPPING_THRESHOLD_USD, currency: 'USD' },
                shippingRate: { '@type': 'MonetaryAmount', value: STANDARD_SHIPPING_USD, currency: 'USD' },
              },
              {
                ...standardShipping,
                orderValue: { '@type': 'MonetaryAmount', minValue: FREE_SHIPPING_THRESHOLD_USD + 0.01, currency: 'USD' },
                shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'USD' },
              },
            ],
          },
        }}
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold uppercase tracking-wider text-primary md:text-4xl">{t('info.shippingInfo', language)}</h1>
        <div className="mt-8 space-y-6 text-text-secondary">
          <p>{language === 'fa' ? 'ما تلاش می‌کنیم محصولات وایرو شما را در اسرع وقت به شما برسانیم. همه سفارشات ظرف ۱ تا ۲ روز کاری پردازش می‌شوند.' : 'We aim to get your VYRO pieces to you as quickly as possible. All orders are processed within 1–2 business days.'}</p>
          <h2 className="text-lg font-semibold text-primary">{language === 'fa' ? 'گزینه‌های ارسال' : 'Shipping Options'}</h2>
          <ul className="list-disc pl-5 rtl:pr-5 rtl:mr-5">
            <li>{t('info.standardShipping', language)}</li>
            <li>{language === 'fa'
              ? `هزینهٔ ارسال استاندارد سفارش‌های تا ${FREE_SHIPPING_THRESHOLD_USD.toLocaleString('fa-IR')} دلار، معادل ${STANDARD_SHIPPING_USD.toLocaleString('fa-IR')} دلار است.`
              : `Standard shipping costs $${STANDARD_SHIPPING_USD} for orders up to $${FREE_SHIPPING_THRESHOLD_USD}.`}</li>
            <li>{t('info.expressShipping', language)}</li>
          </ul>
          <h2 className="text-lg font-semibold text-primary">{language === 'fa' ? 'ارسال بین‌المللی' : 'International Shipping'}</h2>
          <p>{t('info.internationalShipping', language)}</p>
          <h2 className="text-lg font-semibold text-primary">{language === 'fa' ? 'پیگیری سفارش' : 'Order Tracking'}</h2>
          <p>{t('info.orderTracking', language)}</p>
        </div>
      </div>
    </>
  );
}
