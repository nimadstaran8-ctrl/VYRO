import { Link } from 'react-router-dom';
import { SEO } from '../../components/ui/SEO';
import { ROUTES } from '../../constants/routes';
import { useLanguageStore } from '../../stores/languageStore';

interface GuideCopy {
  title: string;
  intro: string;
  sections: { title: string; body: string }[];
  links: { to: string; label: string }[];
}

function BuyingGuide({ title, intro, sections, links }: GuideCopy) {
  return (
    <>
      <SEO title={title} description={intro} />
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold leading-tight text-primary md:text-4xl">{title}</h1>
        <p className="mt-4 leading-relaxed text-text-secondary">{intro}</p>
        {sections.map((section) => (
          <section key={section.title} className="mt-8">
            <h2 className="text-xl font-semibold text-primary">{section.title}</h2>
            <p className="mt-2 leading-relaxed text-text-secondary">{section.body}</p>
          </section>
        ))}
        <div className="mt-10 flex flex-wrap gap-3">
          {links.map(({ to, label }) => (
            <Link key={to} to={to} className="rounded-full border border-border px-5 py-3 text-sm font-medium text-primary underline-offset-4 hover:underline">
              {label}
            </Link>
          ))}
        </div>
      </article>
    </>
  );
}

export function HatSizeGuide() {
  const language = useLanguageStore((state) => state.language);
  const copy = language === 'fa' ? {
    title: 'راهنمای انتخاب سایز کلاه',
    intro: 'در این راهنمای وایرو یاد می‌گیری چطور دور سرت را اندازه بگیری و هنگام انتخاب کلاه کپ، باکت یا فدورا به چه نکاتی توجه کنی.',
    sections: [
      {
        title: 'دور سر را اندازه بگیر',
        body: 'متر خیاطی را دور سر و روی خطی بگذار که لبهٔ کلاه قرار می‌گیرد. معمولاً این خط کمی بالای ابروها و گوش‌هاست. متر را صاف نگه دار، بدون اینکه بفشاری، و اندازه را به سانتی‌متر یادداشت کن. اگر متر نداری، همین کار را با نخ انجام بده و طول نخ را با خط‌کش اندازه بگیر.',
      },
      {
        title: 'اندازه را با مشخصات همان مدل مقایسه کن',
        body: 'اگر محصول بازهٔ اندازه دارد، عدد دور سر را با همان بازه مقایسه کن. سایزهای S/M و L/XL بین مدل‌ها می‌توانند متفاوت باشند. برای کلاه فری‌سایز هم بازهٔ دور سر یا نوع بند تنظیم را بررسی کن. اگر این اطلاعات درج نشده، قبل از سفارش از پشتیبانی بپرس.',
      },
      {
        title: 'فیت کپ، باکت و فدورا را بررسی کن',
        body: 'در کپ قابل تنظیم، بند باید آن‌قدر جا برای تنظیم داشته باشد که کلاه بدون فشار روی پیشانی ثابت بماند. کلاه باکت باید راحت باشد و هنگام خم‌شدن جلوی چشم را نگیرد. در فدورای ثابت، دور داخلی کلاه مهم است و بهتر است اندازه را پیش از خرید دقیق بررسی کنی.',
      },
    ],
    links: [{ to: ROUTES.HATS, label: 'دیدن کلاه‌های وایرو' }, { to: ROUTES.CONTACT, label: 'پرسیدن اندازهٔ یک مدل' }],
  } : {
    title: 'How to Measure Your Hat Size',
    intro: 'Use this VYRO guide to measure your head and check the fit of a cap, bucket hat, or fedora before buying.',
    sections: [
      {
        title: 'Measure where the hat will sit',
        body: 'Wrap a soft measuring tape around your head where the hat band will rest, usually just above your eyebrows and ears. Keep the tape level and snug without pulling it tight. Write down the measurement in centimetres. You can also use a piece of string and measure it with a ruler.',
      },
      {
        title: 'Check the measurements for that model',
        body: 'Compare your measurement with the range listed for the individual hat. S/M and L/XL can vary between styles. A one-size cap can have a limited adjustment range, so check the strap range when listed. If the range is missing, ask for the measurements before ordering.',
      },
      {
        title: 'Check the fit for the style you want',
        body: 'An adjustable cap should stay in place without pressing against your forehead. A bucket hat should sit comfortably without falling over your eyes when you look down. For a fixed-band fedora, check the inside circumference before buying.',
      },
    ],
    links: [{ to: ROUTES.HATS, label: 'Browse VYRO hats' }, { to: ROUTES.CONTACT, label: 'Ask about a hat measurement' }],
  };

  return <BuyingGuide {...copy} />;
}

export function FrameGuide() {
  const language = useLanguageStore((state) => state.language);
  const copy = language === 'fa' ? {
    title: 'چه عینکی به فرم صورتم میاد؟',
    intro: 'با راهنمای وایرو چند شکل فریم را بر اساس خط فک و پهنای صورت مقایسه کن و قبل از خرید اندازه و راحتی فریم را هم بررسی کن.',
    sections: [
      {
        title: 'به خط فک و پهنای صورت نگاه کن',
        body: 'روبه‌روی آینه بایست و پهنای پیشانی، گونه‌ها و فک را مقایسه کن. اگر عرض و طول صورت نزدیک است و فک قوس ملایمی دارد، صورت به فرم گرد نزدیک است. اگر خط فک زاویه‌دارتر است، فرم مربعی را هم در نظر بگیر. اگر صورت کشیده‌تر یا بالای آن پهن‌تر است، مدل‌های بیضی یا قلبی را برای مقایسه در نظر بگیر.',
      },
      {
        title: 'با دو شکل متفاوت شروع کن',
        body: 'اگر صورتت گرد است، فریم مستطیلی یا ویفرر را کنار یک فریم گرد امتحان کن. برای فک زاویه‌دار، فریم گرد یا بیضی تضاد ملایمی ایجاد می‌کند. اگر صورتت بیضی است، شکل‌های مختلف را با عرض‌های نزدیک به هم مقایسه کن. اگر پیشانی پهن‌تر از فک است، یک فریم سبک یا خلبانی هم امتحان کن. این‌ها پیشنهادهای استایلی‌اند و انتخاب به سلیقه‌ات بستگی دارد.',
      },
      {
        title: 'فیت را با عینک فعلی‌ات مقایسه کن',
        body: 'اگر عینک راحتی داری، عددهای روی داخل دسته‌اش را با مشخصات فریم جدید مقایسه کن. در نوشته‌ای مثل ۵۲–۱۸–۱۴۰، عددها معمولاً عرض یک عدسی، عرض پل و طول دسته به میلی‌مترند. در پرو فریم نگاه کن که روی بینی سر نخورد، به شقیقه فشار نیاورد و هنگام لبخند به گونه‌ها برخورد نکند.',
      },
    ],
    links: [{ to: ROUTES.STYLE_FINDER, label: 'پیدا کردن فریم با استایل‌یاب وایرو' }, { to: ROUTES.GLASSES, label: 'دیدن فریم‌ها و عینک‌های آفتابی' }],
  } : {
    title: 'How to Choose Glasses for Your Face Shape',
    intro: 'Compare a few frame shapes with VYRO, then check the measurements and comfort before choosing a pair.',
    sections: [
      {
        title: 'Look at your jawline and proportions',
        body: 'Look straight into a mirror and compare the width of your forehead, cheeks, and jaw. If your face is about as wide as it is long with a gently curved jaw, it may be closer to round. A more angular jaw may be closer to square. Compare oval and heart shapes if the face is longer or noticeably wider at the forehead.',
      },
      {
        title: 'Try two contrasting frame shapes',
        body: 'Compare a rectangular or wayfarer frame with a round frame on a round face. Round or oval frames can soften the contrast with a square jaw. If your face is oval, compare different shapes in a similar width. If your forehead is wider than your jaw, also try a lightweight frame or an aviator. These are styling suggestions, so choose the combination you like.',
      },
      {
        title: 'Compare the measurements with a pair you own',
        body: 'Check the numbers printed inside a comfortable frame. In a marking such as 52–18–140, the numbers usually refer to lens width, bridge width, and temple length in millimetres. When trying frames on, check that they stay on your nose, feel comfortable at the temples, and clear your cheeks when you smile.',
      },
    ],
    links: [{ to: ROUTES.STYLE_FINDER, label: 'Try the VYRO Style Finder' }, { to: ROUTES.GLASSES, label: 'Browse frames and sunglasses' }],
  };

  return <BuyingGuide {...copy} />;
}
