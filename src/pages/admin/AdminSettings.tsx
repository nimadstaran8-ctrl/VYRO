import { useState } from 'react';
import { Save, Globe, Bell, Shield, Palette, CreditCard, Sparkles, AlertTriangle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useLanguageStore } from '../../stores/languageStore';
import { t, type Language } from '../../lib/i18n';
import {
  getSettings,
  updateStoreSettings,
  updateLanguageSettings,
  updateCurrencySettings,
  updatePaymentSettings,
  updateAIStylistSettings,
  type Settings,
} from '../../services/settings';
import { getProducts } from '../../services/catalog/productService';
import { findProductsWithMissingAttributes } from '../../features/style-finder/services/recommendationEngine';
import type { ScoringWeights } from '../../features/style-finder/types';
import { DEFAULT_WEIGHTS } from '../../features/style-finder/types';
import type { Style } from '../../types';
import { STYLES } from '../../constants/product';
import { setUsdToTomanRate } from '../../services/currency';

export function AdminSettings() {
  const lang = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);
  const language = lang as Language;
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [settings, setSettings] = useState<Settings>(() => getSettings());
  const [missingAttributes, setMissingAttributes] = useState(() => findProductsWithMissingAttributes(getProducts()));

  const refreshMissingAttributes = () => {
    setMissingAttributes(findProductsWithMissingAttributes(getProducts()));
  };

  const handleSave = () => {
    setIsSaving(true);

    const storeResult = updateStoreSettings(settings.store);
    if (!storeResult.success) {
      setIsSaving(false);
      setSaveMessage(language === 'fa' ? 'نام سایت نمی‌تواند خالی باشد' : 'Site name is required');
      setTimeout(() => setSaveMessage(null), 3000);
      return;
    }
    updateLanguageSettings(settings.language);
    updatePaymentSettings(settings.payment);
    updateAIStylistSettings(settings.aiStylist);

    const currencyResult = updateCurrencySettings(settings.currency);
    if (currencyResult.success && settings.currency.exchangeRate) {
      setUsdToTomanRate(settings.currency.exchangeRate);
    }

    if (settings.language.defaultLanguage !== lang) {
      setLanguage(settings.language.defaultLanguage);
    }

    setIsSaving(false);
    setSaveMessage(language === 'fa' ? 'تنظیمات با موفقیت ذخیره شد' : 'Settings saved successfully');
    setTimeout(() => setSaveMessage(null), 3000);
  };

  const updateStore = (field: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      store: { ...prev.store, [field]: value }
    }));
  };

  const updatePayment = (field: 'cardNumber' | 'cardHolder', value: string) => {
    setSettings(prev => ({
      ...prev,
      payment: { ...prev.payment, [field]: value }
    }));
  };

  const updateCurrency = (field: string, value: string | number) => {
    setSettings(prev => ({
      ...prev,
      currency: { ...prev.currency, [field]: value }
    }));
  };

  const updateAIStylist = (field: string, value: unknown) => {
    setSettings(prev => ({
      ...prev,
      aiStylist: { ...prev.aiStylist, [field]: value }
    }));
  };

  const updateAIStylistWeight = (field: keyof ScoringWeights, value: number) => {
    setSettings(prev => ({
      ...prev,
      aiStylist: {
        ...prev.aiStylist,
        weights: { ...prev.aiStylist.weights, [field]: Math.max(0, value) }
      }
    }));
  };

  const toggleStyleEnabled = (style: Style) => {
    setSettings(prev => {
      const current = prev.aiStylist.enabledStyles;
      const next = current.includes(style)
        ? current.filter(s => s !== style)
        : [...current, style];
      return { ...prev, aiStylist: { ...prev.aiStylist, enabledStyles: next } };
    });
  };

  const resetWeights = () => {
    setSettings(prev => ({
      ...prev,
      aiStylist: { ...prev.aiStylist, weights: { ...DEFAULT_WEIGHTS } }
    }));
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-primary">{t('adminNav.settings', language)}</h1>
          <p className="mt-1 text-sm text-text-secondary">
            {language === 'fa' ? 'تنظیمات عمومی فروشگاه' : 'General store settings'}
          </p>
        </div>
        <Button onClick={handleSave} isLoading={isSaving}>
          <Save className="h-4 w-4 ltr:ml-2 rtl:mr-2" />
          {language === 'fa' ? 'ذخیره تغییرات' : 'Save Changes'}
        </Button>
      </div>

      {saveMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl dark:bg-green-950/20 dark:border-green-800">
          <p className="text-sm text-green-600 dark:text-green-400">{saveMessage}</p>
        </div>
      )}

      <div className="space-y-6">
        <div className="bg-surface rounded-2xl p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-primary">
              {language === 'fa' ? 'نام سایت' : 'Site name'}
            </h2>
          </div>
          <p className="mb-4 text-sm text-text-secondary">
            {language === 'fa'
              ? 'این نام در لوگوی سایت، عنوان تب، فوتر، فاکتور و لودینگ نمایش داده می‌شود.'
              : 'This name appears in the logo, browser title, footer, invoices, and startup loader.'}
          </p>
          <Input
            label={language === 'fa' ? 'نام سایت' : 'Site name'}
            value={settings.store.storeName}
            onChange={(e) => updateStore('storeName', e.target.value)}
            required
          />
        </div>

        <div className="bg-surface rounded-2xl p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-primary">
              {language === 'fa' ? 'عمومی' : 'General'}
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={language === 'fa' ? 'ایمیل فروشگاه' : 'Store Email'}
              type="email"
              value={settings.store.contactEmail}
              onChange={(e) => updateStore('contactEmail', e.target.value)}
            />
            <Input
              label={language === 'fa' ? 'تلفن تماس' : 'Contact Phone'}
              value={settings.store.contactPhone}
              onChange={(e) => updateStore('contactPhone', e.target.value)}
            />
            <Input
              label={language === 'fa' ? 'آدرس' : 'Address'}
              value={settings.store.address}
              onChange={(e) => updateStore('address', e.target.value)}
            />
          </div>
          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-primary">
              {language === 'fa' ? 'توضیحات فروشگاه' : 'Store Description'}
            </label>
            <textarea
              value={settings.store.storeDescription}
              onChange={(e) => updateStore('storeDescription', e.target.value)}
              rows={2}
              className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-primary placeholder:text-text-secondary focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Palette className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-primary">
              {language === 'fa' ? 'زبان' : 'Language'}
            </h2>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setSettings(prev => ({
                ...prev,
                language: { ...prev.language, defaultLanguage: 'fa' }
              }))}
              className={`flex-1 rounded-xl border p-4 transition-colors ${
                settings.language.defaultLanguage === 'fa'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-border text-text-secondary hover:border-primary/50'
              }`}
            >
              <span className="block text-2xl mb-1">🇮🇷</span>
              <span className="font-medium">فارسی</span>
            </button>
            <button
              onClick={() => setSettings(prev => ({
                ...prev,
                language: { ...prev.language, defaultLanguage: 'en' }
              }))}
              className={`flex-1 rounded-xl border p-4 transition-colors ${
                settings.language.defaultLanguage === 'en'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-border text-text-secondary hover:border-primary/50'
              }`}
            >
              <span className="block text-2xl mb-1">🇬🇧</span>
              <span className="font-medium">English</span>
            </button>
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <span className="text-primary font-medium">ریال</span>
            <h2 className="text-lg font-semibold text-primary">
              {language === 'fa' ? 'ارز' : 'Currency'}
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-primary">
                {language === 'fa' ? 'واحد پول پیش‌فرض' : 'Default Currency'}
              </label>
              <select
                value={settings.currency.defaultCurrency}
                onChange={(e) => updateCurrency('defaultCurrency', e.target.value)}
                className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-primary focus:border-primary focus:outline-none"
              >
                <option value="IRR">IRR - Iranian Rial</option>
                <option value="USD">USD - US Dollar</option>
              </select>
            </div>
            <Input
              label={language === 'fa' ? 'نرخ تبدیل به دلار (تومان)' : 'Exchange Rate to USD (Toman)'}
              type="number"
              value={settings.currency.exchangeRate.toString()}
              onChange={(e) => updateCurrency('exchangeRate', Number(e.target.value))}
            />
          </div>
          {settings.currency.exchangeRateLastUpdated && (
            <p className="mt-2 text-xs text-text-secondary">
              {language === 'fa' ? 'آخرین به‌روزرسانی:' : 'Last updated:'} {settings.currency.exchangeRateLastUpdated}
            </p>
          )}
        </div>

        <div className="bg-surface rounded-2xl p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-primary">
              {language === 'fa' ? 'پرداخت کارت به کارت' : 'Card-to-Card Payment'}
            </h2>
          </div>
          <p className="mb-4 text-sm text-text-secondary">
            {language === 'fa'
              ? 'این شماره کارت در صفحه پرداخت به مشتری نمایش داده می‌شود و مشتری فیش واریز را آپلود می‌کند. برای تغییر فروشگاه، کافی است شماره کارت جدید را ذخیره کنید.'
              : 'This card number is shown to customers at checkout, who upload a transfer receipt. To hand the shop over, simply save the new card number.'}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={language === 'fa' ? 'شماره کارت' : 'Card Number'}
              placeholder="0000 0000 0000 0000"
              value={settings.payment.cardNumber}
              onChange={(e) => updatePayment('cardNumber', e.target.value)}
              inputMode="numeric"
              className="sm:col-span-2"
            />
            <Input
              label={language === 'fa' ? 'نام صاحب کارت' : 'Card Holder Name'}
              value={settings.payment.cardHolder}
              onChange={(e) => updatePayment('cardHolder', e.target.value)}
              className="sm:col-span-2"
            />
          </div>
          <p className="mt-3 text-xs text-text-secondary">
            {settings.payment.cardNumber.replace(/\D/g, '').length >= 13
              ? (language === 'fa'
                ? 'شماره کارت تنظیم شده و در صفحه پرداخت نمایش داده می‌شود.'
                : 'Card number is set and will be shown at checkout.')
              : (language === 'fa'
                ? 'تا زمانی که شماره کارت ذخیره نشود، پرداخت کارت به کارت در صفحه پرداخت غیرفعال است.'
                : 'Card-to-card payment stays disabled at checkout until a card number is saved.')}
          </p>
        </div>

        <div className="bg-surface rounded-2xl p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-primary">
              {language === 'fa' ? 'اعلان‌ها' : 'Notifications'}
            </h2>
          </div>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-primary">
              {language === 'fa' ? 'ارسال اعلان‌های سفارش جدید' : 'Send new order notifications'}
            </span>
            <div className="relative w-11 h-6 bg-border rounded-full peer peer-checked:bg-primary peer-focus:outline-none after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full"></div>
          </label>
        </div>

        <div className="bg-surface rounded-2xl p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-primary">
              {language === 'fa' ? 'حالت تعمیر' : 'Maintenance'}
            </h2>
          </div>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-primary">
              {language === 'fa' ? 'فعال‌سازی حالت تعمیر' : 'Enable maintenance mode'}
            </span>
            <div className="relative w-11 h-6 bg-border rounded-full peer peer-checked:bg-primary peer-focus:outline-none after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full"></div>
          </label>
        </div>

        <div className="bg-surface rounded-2xl p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-primary">
              {t('aiStylist.admin.title', language)}
            </h2>
          </div>
          <p className="mb-4 text-sm text-text-secondary">
            {t('aiStylist.admin.description', language)}
          </p>

          <label className="mb-6 flex items-center justify-between cursor-pointer">
            <span className="text-primary">{t('aiStylist.admin.enabled', language)}</span>
            <input
              type="checkbox"
              checked={settings.aiStylist.enabled}
              onChange={(e) => updateAIStylist('enabled', e.target.checked)}
              className="h-5 w-5 rounded border-border text-primary focus:ring-primary"
            />
          </label>

          <div className="mb-6">
            <span className="mb-2 block text-sm font-medium text-primary">
              {t('aiStylist.admin.enabledStyles', language)}
            </span>
            <div className="flex flex-wrap gap-2">
              {STYLES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => toggleStyleEnabled(s.value)}
                  className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                    settings.aiStylist.enabledStyles.includes(s.value)
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-border text-text-secondary hover:border-primary/50'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <label className="flex items-center justify-between cursor-pointer sm:col-span-2">
              <span className="text-primary">{t('aiStylist.admin.requireStock', language)}</span>
              <input
                type="checkbox"
                checked={settings.aiStylist.requireStock}
                onChange={(e) => updateAIStylist('requireStock', e.target.checked)}
                className="h-5 w-5 rounded border-border text-primary focus:ring-primary"
              />
            </label>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-primary">
                {t('aiStylist.admin.maxRecommendations', language)}
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={settings.aiStylist.maxRecommendations}
                onChange={(e) => updateAIStylist('maxRecommendations', Math.max(1, Number(e.target.value)))}
                className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-primary focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-primary">{t('aiStylist.admin.weights', language)}</span>
              <button
                type="button"
                onClick={resetWeights}
                className="text-xs text-text-secondary hover:text-primary"
              >
                {t('aiStylist.admin.resetWeights', language)}
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  ['weightStyle', 'styleMatch'],
                  ['weightColor', 'colorMatch'],
                  ['weightCategory', 'categoryMatch'],
                  ['weightBudget', 'budgetFit'],
                  ['weightOccasion', 'occasionMatch'],
                  ['weightRating', 'rating'],
                  ['weightBestSeller', 'bestSeller'],
                  ['weightFeatured', 'featured'],
                  ['weightInStock', 'inStock'],
                ] as const
              ).map(([labelKey, field]) => (
                <div key={field}>
                  <label className="mb-1 block text-xs text-text-secondary">
                    {t(`aiStylist.admin.${labelKey}`, language)}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={settings.aiStylist.weights[field]}
                    onChange={(e) => updateAIStylistWeight(field, Number(e.target.value))}
                    className="w-full rounded-xl border border-border bg-surface px-4 py-2 text-sm text-primary focus:border-primary focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500 dark:text-amber-400" />
              <span className="text-sm font-medium text-primary">
                {t('aiStylist.admin.missingAttributes', language)}
              </span>
            </div>
            <p className="mb-3 text-xs text-text-secondary">
              {t('aiStylist.admin.missingAttributesDesc', language)}
            </p>
            <button
              type="button"
              onClick={refreshMissingAttributes}
              className="mb-3 text-xs text-primary hover:underline"
            >
              {t('aiStylist.admin.refreshList', language)}
            </button>
            {missingAttributes.length === 0 ? (
              <p className="text-sm text-green-600 dark:text-green-400">{t('aiStylist.admin.noMissingAttributes', language)}</p>
            ) : (
              <ul className="max-h-48 overflow-auto rounded-xl border border-border bg-background p-2 text-sm">
                {missingAttributes.map((report) => (
                  <li key={report.productId} className="border-b border-border px-2 py-2 last:border-0">
                    <span className="font-medium text-primary">{report.name}</span>
                    <span className="text-text-secondary"> — {report.missing.join(', ')}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
