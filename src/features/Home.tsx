import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Instagram, MapPin, MessageCircle, Phone, Share2 } from 'lucide-react';
import { useI18n } from '../i18n/I18n';
import { business, hasGoogleListing, prettyPhone, tableLabel } from '../data/business';
import { canDishes, dishById, tx, type Dish, type Flavour } from '../data/menu';
import { DishArt, FoodArt, artBg } from '../components/FoodArt';
import { LOOK } from '../components/CanArt';
import { DigCan } from '../components/DigCan';
import { AddButton } from '../components/DishCard';
import { CloudEdge, CloudSign, FairyLights, Vines } from '../components/Scenery';
import { asset } from '../lib/asset';
import { getTable } from '../lib/table';
import { formatINR } from '../lib/money';
import { useTray } from '../lib/tray';
import { waLink } from '../lib/whatsapp';
import { startGoogleReview } from '../lib/googleReview';

const CANS = canDishes();
/** One of each from the kitchen; the full list is on the menu. */
const KITCHEN = ['m1', 'b2', 'f2', 's1', 'g3'];
const flavourOf = (d: Dish) => (d.art as { kind: 'can'; flavour: Flavour }).flavour;

export default function Home() {
  const { t } = useI18n();
  const table = getTable();
  return (
    <>
      <Hero />
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-3 sm:pb-14">
        {table && <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-sm font-bold shadow-card"><span className="h-2 w-2 rounded-full bg-red" />{t('table_at')} <span className="text-red">{tableLabel(table)}</span></p>}
        <QuickActions />
      </section>
      <Shelf />
      <Kitchen />
      <Place />

      <section className="bg-red-deep text-cream">
        <CloudEdge color="#BFDDF2" flip className="-mt-px" />
        <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-14 pt-8 sm:pb-20 sm:pt-12 md:grid-cols-[1.4fr_1fr] md:items-end">
          <div>
            <h2 className="h-display max-w-xl text-[34px] leading-[1.05] sm:text-5xl">{t('rv_title')}</h2>
            <p className="mt-3 max-w-md text-[16px] text-cream/85">{t('rv_sub')}</p>
          </div>
          <div className="flex flex-wrap gap-2.5 md:justify-end">
            <Link to="/review" className="btn bg-cream text-red-deep hover:bg-paper">{t('cta_review')} <ArrowRight className="h-5 w-5" /></Link>
            {hasGoogleListing && <button onClick={() => startGoogleReview()} className="btn border-2 border-cream/40 text-cream">{t('rv_direct')}</button>}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-night text-cream">
        <FairyLights className="absolute inset-0 h-full w-full opacity-70" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:py-20 md:grid-cols-2 md:items-center">
          <CloudSign className="mx-auto w-full max-w-[380px]" />
          <div>
            <h2 className="h-display text-[34px] leading-[1.05] sm:text-5xl">{t('order_title')}</h2>
            <p className="mt-3 max-w-md text-[16px] text-cream/85">{t('order_sub')}</p>
            <ul className="mt-6 space-y-1">
              {[[business.whatsapp, business.phone], [business.whatsappAlt, business.phoneAlt]].map(([wa, tel]) => (
                <li key={wa}><a href={waLink('Hi Coco Crumb!', wa)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[48px] items-center gap-3 font-display text-[28px] font-bold tabular-nums hover:text-amber"><MessageCircle className="h-6 w-6 text-amber" />{prettyPhone(tel)}</a></li>
              ))}
              <li><a href={business.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[48px] items-center gap-3 font-display text-xl font-semibold hover:text-amber"><Instagram className="h-6 w-6 text-amber" />{business.instagramHandle}</a></li>
              {business.address && <li className="flex gap-3 pt-2"><MapPin className="mt-1 h-5 w-5 shrink-0 text-amber" /><a href={business.mapsUrl || undefined} target="_blank" rel="noopener noreferrer">{business.address}</a></li>}
              {business.hours && <li className="flex gap-3 pt-2"><Clock className="mt-1 h-5 w-5 shrink-0 text-amber" />{business.hours}</li>}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

/** Night outside, lights on, one can in the middle. The can is the control: tap to dig, swap flavours, add to tray. */
function Hero() {
  const { t, lang } = useI18n();
  const [i, setI] = useState(1);
  const [picked, setPicked] = useState(false);
  const dish = CANS[i], flavour = flavourOf(dish);
  const [a, b] = [t('hero_a'), t('hero_b')];
  return (
    <section className="relative overflow-hidden bg-night text-cream">
      <FairyLights className="absolute inset-x-0 top-0 h-full w-full" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-4 bg-rose sm:h-[2.2vw]" />
      <Vines className="absolute -left-10 -top-1 w-[150px] max-[359px]:-left-14 max-[359px]:w-[120px] sm:-left-4 sm:w-[210px] lg:w-[270px]" />
      <Vines flip className="absolute -right-12 -top-1 w-[140px] max-[359px]:-right-14 max-[359px]:w-[120px] sm:-right-4 sm:w-[210px] lg:w-[270px]" />
      <CloudEdge color="#EBA6B8" className="absolute inset-x-0 bottom-4 sm:bottom-[2.2vw]" />
      <CloudEdge color="#FFE4E9" className="absolute inset-x-0 -bottom-px" />

      <div className="relative mx-auto grid max-w-6xl px-4 pb-16 pt-6 sm:pb-[9vw] sm:pt-14 md:min-h-[610px] md:grid-cols-[1fr_minmax(300px,380px)_1fr] md:items-center md:gap-4">
        <div className="text-center md:self-center md:pt-24 md:text-left">
          <h1 className="h-display mx-auto max-w-[240px] text-[42px] leading-[.98] max-[359px]:max-w-[190px] max-[359px]:text-[33px] sm:max-w-none sm:text-6xl lg:text-[72px]">{a}<br />{b}</h1>
          <p className="mx-auto mt-3 max-w-[250px] text-[15px] leading-snug text-cream/90 sm:max-w-xs sm:text-[17px] md:mx-0">{t('hero_sub')}</p>
          <div className="mt-6 hidden flex-wrap gap-2.5 md:flex"><HeroCtas /></div>
        </div>

        <div className="relative mx-auto mt-1 w-full max-w-[290px] md:mt-0 md:max-w-none">
          <div aria-hidden className="absolute inset-0 -m-10 transition-[background] duration-500" style={{ background: `radial-gradient(closest-side, ${LOOK[flavour].glow}99, transparent)` }} />
          <DigCan dark auto={!picked} flavour={flavour} onFinished={() => setI((n) => (n + 1) % CANS.length)} className="relative h-[258px] w-full sm:h-[380px] md:h-[460px]" />
        </div>

        <div className="relative z-10 mt-5 md:mt-0 md:pl-4 md:pt-24">
          <div className="flex items-center justify-between gap-3 max-[359px]:flex-col max-[359px]:gap-2 max-[359px]:text-center md:block">
            <div>
              <Link to={`/menu/${dish.slug}`} className="block font-display text-[22px] font-bold leading-tight hover:text-amber md:text-3xl">{tx(dish.name, lang)}</Link>
              <span className="font-display text-xl font-semibold text-amber md:mt-1 md:block md:text-2xl">{formatINR(dish.variants[0].pricePaise)}</span>
            </div>
            <div className="shrink-0 md:mt-4"><AddButton variantId={dish.variants[0].id} available size="lg" /></div>
          </div>
          <div role="radiogroup" aria-label={t('pick_flavour')} className="mt-3 flex justify-between md:justify-start">
            {CANS.map((d, k) => {
              const l = LOOK[flavourOf(d)];
              return (
                <button key={d.id} role="radio" aria-checked={k === i} aria-label={tx(d.name, lang)} title={tx(d.name, lang)} onClick={() => { setI(k); setPicked(true); }}
                  className={`grid h-11 w-11 place-items-center rounded-full border-[3px] transition-colors ${k === i ? 'border-cream' : 'border-transparent'}`}>
                  <span className="block h-8 w-8 overflow-hidden rounded-full" style={{ background: `linear-gradient(${l.crumb} 0 34%, ${l.cream} 34% 64%, ${l.crumb2} 64%)` }} />
                </button>
              );
            })}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5 md:hidden"><HeroCtas /></div>
        </div>
      </div>
    </section>
  );
}
function HeroCtas() {
  const { t } = useI18n();
  return (
    <>
      <Link to="/menu" className="btn whitespace-nowrap bg-cream text-char hover:bg-paper">{t('cta_menu')}</Link>
      <Link to="/craving" className="btn whitespace-nowrap bg-rose text-char hover:bg-cream">{t('cta_craving')}</Link>
    </>
  );
}

function QuickActions() {
  const { t } = useI18n();
  const share = async () => {
    const data = { title: business.name, url: window.location.origin };
    try { if (navigator.share) await navigator.share(data); else await navigator.clipboard.writeText(data.url); } catch { /* user cancelled */ }
  };
  const items = [
    { label: t('whatsapp'), Icon: MessageCircle, href: waLink('Hi Coco Crumb!') },
    { label: t('call'), Icon: Phone, href: `tel:${business.phone}` },
    { label: t('instagram'), Icon: Instagram, href: business.instagram },
    ...(business.mapsUrl ? [{ label: t('directions'), Icon: MapPin, href: business.mapsUrl }] : []),
  ];
  const cls = 'flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-2xl bg-paper px-1 py-2.5 text-[13px] font-semibold shadow-card tap sm:flex-row sm:gap-2 sm:text-[15px]';
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3">
      {items.map(({ label, Icon, href }) => <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className={cls}><Icon className="h-5 w-5 text-red" />{label}</a>)}
      <button onClick={share} className={cls}><Share2 className="h-5 w-5 text-red" />{t('share')}</button>
    </div>
  );
}

/** The priced dessert cans standing on wooden shelves against the cafe's butter-yellow wall. */
function Shelf() {
  const { t, lang } = useI18n();
  const { getPricePaise } = useTray();
  return (
    <section className="bg-butter">
      <CloudEdge color="#FFE4E9" flip className="-mt-px" />
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-6 sm:pb-20 sm:pt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="h-display text-[34px] leading-[1.05] sm:text-5xl">{t('shelf_title')}</h2>
          <Link to="/menu" className="mb-1 inline-flex min-h-[44px] shrink-0 items-center gap-1 text-[15px] font-bold text-red">{t('menu_all')} <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <ul className="mt-7 grid grid-cols-2 gap-y-9 md:grid-cols-4 md:gap-y-12">
          {CANS.map((d) => (
            <li key={d.id} className="group relative flex flex-col">
              <Link to={`/menu/${d.slug}`} className="block px-2 sm:px-5"><DishArt dish={d} title={tx(d.name, lang)} className="block w-full translate-y-[7px] transition-transform duration-300 group-hover:-translate-y-1" /></Link>
              <Plank />
              <div className="flex flex-1 flex-col items-center gap-2.5 px-1.5 pt-4 text-center">
                <Link to={`/menu/${d.slug}`} className="grid min-h-[40px] place-items-center rounded-[14px_18px_12px_20px] bg-char px-3 py-1.5 font-display text-[15px] font-semibold leading-tight text-cream sm:text-[17px]">{tx(d.name, lang)}</Link>
                <div className="mt-auto flex items-center gap-2.5">
                  <span className="rounded-[10px_16px_12px_14px] bg-rose px-2.5 py-1 font-display text-lg font-bold">{formatINR(getPricePaise(d.variants[0].id, d.variants[0].pricePaise))}</span>
                  <AddButton variantId={d.variants[0].id} available={d.variants[0].available} />
                </div>
              </div>
            </li>
          ))}
          <li className="relative flex flex-col">
            <Link to="/craving" className="mx-2 flex flex-1 flex-col justify-between rounded-[26px] bg-red p-4 text-cream tap sm:mx-4 sm:p-5">
              <span className="font-display text-[23px] font-bold leading-[1.08] sm:text-3xl">{t('quiz_title')}</span>
              <FoodArt art={{ kind: 'can', flavour: 'kitkat' }} className="mx-auto w-[85%] max-w-[190px]" />
              <span className="flex items-end justify-between gap-2 text-[14px] font-semibold">{t('quiz_sub')}<ArrowRight className="h-6 w-6 shrink-0" /></span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
const Plank = () => <div aria-hidden><div className="h-2.5 bg-[#B97A4B]" /><div className="h-2 bg-[#8A5430]" /><div className="h-2 bg-char/10" /></div>;

function Kitchen() {
  const { t, lang } = useI18n();
  const items = KITCHEN.map((id) => dishById(id)!);
  return (
    <section className="bg-rose">
      <CloudEdge color="#F9E0B0" flip className="-mt-px" />
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-6 sm:pb-20 sm:pt-10">
        <h2 className="h-display max-w-lg text-[34px] leading-[1.05] sm:text-5xl">{t('bites_title')}</h2>
        <p className="mt-3 max-w-md text-[16px]">{t('bites_sub')}</p>
        <ul className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-5">
          {items.map((d, k) => (
            <li key={d.id} className={k === 0 ? 'col-span-2 md:col-span-1' : ''}>
              <Link to={`/menu?cat=${d.category}`} className={`flex h-full items-center gap-3 rounded-[26px] bg-paper p-4 tap ${k === 0 ? 'flex-row md:flex-col' : 'flex-col'}`}>
                <span className={`grid place-items-center rounded-[20px] ${k === 0 ? 'w-1/2 md:w-full' : 'w-full'}`} style={{ background: artBg(d) }}><DishArt dish={d} className="w-4/5 max-w-[150px] py-2" /></span>
                <span className={k === 0 ? 'md:text-center' : 'text-center'}><span className="block font-display text-xl font-bold leading-tight">{tx(d.name, lang)}</span><span className="mt-1 block text-[14px] font-semibold text-red">{formatINR(d.variants[0].pricePaise)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Real photos of the cafe, framed like the arched mirror on its wall. */
function Place() {
  const { t } = useI18n();
  return (
    <section className="overflow-hidden bg-sky">
      <CloudEdge color="#EBA6B8" flip className="-mt-px" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-14 pt-6 sm:pb-20 sm:pt-10 md:grid-cols-[1fr_1.5fr] md:items-center">
        <div>
          <h2 className="h-display text-[34px] leading-[1.05] sm:text-5xl">{t('place_title')}</h2>
          <p className="mt-3 max-w-sm text-[16px]">{t('place_sub')}</p>
          <a href={business.instagram} target="_blank" rel="noopener noreferrer" className="btn mt-5 bg-char text-cream"><Instagram className="h-5 w-5" />{business.instagramHandle}</a>
        </div>
        <div className="grid grid-cols-[1.45fr_1fr] items-end gap-3 sm:gap-5">
          {([['/shop/flower-sign.webp', t('photo_sign'), 'aspect-square', '100% 50%'], ['/shop/fairy-lights.webp', t('photo_lights'), 'aspect-[3/4.4]', '50% 50%']] as const).map(([src, alt, ratio, pos], k) => (
            <motion.figure key={src} initial={{ y: 24 }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ delay: k * 0.08 }}>
              <img src={asset(src)} alt={alt} loading="lazy" className={`w-full rounded-b-[22px] rounded-t-full border-[7px] border-paper object-cover ${ratio}`} style={{ objectPosition: pos }} />
              <figcaption className="mt-2 text-center text-[14px] font-semibold">{alt}</figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
