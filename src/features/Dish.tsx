import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MessageSquareHeart } from 'lucide-react';
import { categories, dishBySlug, dishes, tx } from '../data/menu';
import { useI18n } from '../i18n/I18n';
import { artBg, DishArt } from '../components/FoodArt';
import { AddButton, DishCard } from '../components/DishCard';
import { DigCan } from '../components/DigCan';
import { DemoBadge, DietMark } from '../components/bits';
import { formatINR } from '../lib/money';
import { useTray } from '../lib/tray';

export default function Dish() {
  const { slug = '' } = useParams();
  const dish = dishBySlug(slug);
  const { t, lang } = useI18n();
  const { isAvailable } = useTray();
  const nav = useNavigate();
  const [vid, setVid] = useState(() => dish?.variants.find((v) => isAvailable(v.id, v.available))?.id ?? dish?.variants[0]?.id);
  if (!dish) return <div className="px-4 py-24 text-center"><p className="font-bold">{t('no_results')}</p><Link to="/menu" className="btn-red mt-4">{t('nav_menu')}</Link></div>;
  const v = dish.variants.find((x) => x.id === vid) ?? dish.variants[0];
  const cat = categories.find((c) => c.id === dish.category)!;
  const more = dishes.filter((d) => d.category === dish.category && d.id !== dish.id).slice(0, 3);

  return (
    <div className="mx-auto max-w-5xl px-4">
      <button onClick={() => (history.length > 1 ? nav(-1) : nav('/menu'))} className="mb-1 mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-brown hover:text-char"><ArrowLeft className="h-4 w-4" />{tx(cat.name, lang)}</button>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-[28px]" style={{ background: artBg(dish) }}>
          {dish.art.kind === 'can' && !dish.image ? <DigCan key={dish.id} flavour={dish.art.flavour} className="mx-auto my-6 h-[330px] max-w-[340px] sm:h-[420px]" /> : (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 14 }} className="aspect-[4/3] sm:aspect-square">
              <DishArt dish={dish} className="h-full w-full p-8" title={tx(dish.name, lang)} />
            </motion.div>
          )}
        </div>

        <div className="flex flex-col">
          <DemoBadge className="self-start" />
          {dish.comingSoon && <span className="self-start rounded-full bg-amber px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-char">✦ {t('coming_soon')}</span>}
          <div className="mt-3 flex items-start gap-2"><DietMark diet={dish.diet} className="mt-2.5" /><h1 className="h-display text-[28px] leading-tight sm:text-4xl">{tx(dish.name, lang)}</h1></div>
          <p className="mt-2 text-brown">{tx(dish.desc, lang)}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {dish.tags.map((tg) => <span key={tg} className="rounded-full bg-paper px-3 py-1 text-xs font-bold text-brown ring-1 ring-line">{t(`t_${tg}` as never)}</span>)}
          </div>

          {dish.variants.length > 1 && (
            <fieldset className="mt-6">
              <legend className="mb-2 text-sm font-bold">{t('variants')}</legend>
              <div className="grid grid-cols-2 gap-2">
                {dish.variants.map((x) => {
                  const ok = isAvailable(x.id, x.available);
                  return (
                    <label key={x.id} className={`cursor-pointer rounded-2xl border-2 px-4 py-3 transition-all ${x.id === v.id ? 'border-red bg-red/5' : 'border-line bg-paper'} ${!ok ? 'opacity-50' : ''}`}>
                      <input type="radio" name="variant" className="sr-only" checked={x.id === v.id} onChange={() => setVid(x.id)} />
                      <div className="text-sm font-bold">{tx(x.label, lang)}</div>
                      <div className="font-extrabold">{x.pricePaise ? formatINR(x.pricePaise) : t('ask_price')}{!ok && <span className="ml-2 text-xs text-brown">{t(dish.comingSoon ? 'coming_soon' : 'sold_out')}</span>}</div>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          <div className="mt-6 flex items-center justify-between gap-3 rounded-3xl bg-paper p-3 pl-5 shadow-card">
            {dish.askPrice ? <span className="text-[14px] leading-snug">{t('ask_price_note')}</span> : <motion.span key={v.id} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-display text-3xl font-bold">{formatINR(v.pricePaise)}</motion.span>}
            <AddButton variantId={v.id} available={v.available} size="lg" />
          </div>
          <p className="mt-3 text-xs text-brown">{t('illustrative')}</p>

          <Link to={`/review?dish=${dish.id}`} className="mt-6 flex items-center gap-3 rounded-2xl border border-dashed border-red/40 p-4 font-bold text-red tap hover:bg-red/5">
            <MessageSquareHeart className="h-5 w-5" /> {t('cta_review')} →
          </Link>
        </div>
      </div>

      {!!more.length && (
        <section className="mt-12">
          <h2 className="h-display mb-4 text-2xl">{tx(cat.name, lang)}</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">{more.map((d) => <DishCard key={d.id} dish={d} />)}</div>
        </section>
      )}
    </div>
  );
}
