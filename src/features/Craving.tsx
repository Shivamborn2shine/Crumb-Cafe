import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { dishes, tx } from '../data/menu';
import { matchCravings } from '../lib/craving';
import { useI18n } from '../i18n/I18n';
import { FoodArt, artBg, DishArt } from '../components/FoodArt';
import { AddButton } from '../components/DishCard';
import { DietMark } from '../components/bits';
import { Breathe, Progress, Q, slide } from '../components/Flow';
import { formatINR } from '../lib/money';
import type { Flavour } from '../data/menu';
import type { Key } from '../i18n/strings';
import * as I from '../components/CravingIcons';

/** Craving Engine as a calm, playful quiz: one question per screen, then a reveal. Deterministic — no AI. */
const FOOD_STEPS = ['kind', 'flavour', 'texture', 'budget', 'result'] as const;
const KITCHEN_STEPS = ['kind', 'result'] as const; // savoury and sips: show the list straight away
type Opt = { id: string; title: string; desc: string; icon: React.ReactNode; tint: string };

function OptionCard({ o, on, onClick, tile, i }: { o: Opt; on: boolean; onClick: () => void; tile?: boolean; i: number }) {
  return (
    <motion.button onClick={onClick} aria-pressed={on} whileTap={{ scale: 0.96 }}
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 * i, type: 'spring', stiffness: 260, damping: 24 }}
      className={`relative overflow-hidden rounded-[26px] text-left transition-shadow ${on ? 'shadow-lift ring-[3px] ring-red' : 'shadow-card'} ${tile ? 'flex aspect-[4/5] flex-col justify-between p-4' : 'flex items-center gap-4 p-4'}`} style={{ background: o.tint }}>
      <motion.span className="relative" animate={on ? { scale: [1, 1.18, 1.05], rotate: [0, -8, 0] } : { scale: 1 }} transition={{ duration: 0.45 }}>{o.icon}</motion.span>
      <span className="relative min-w-0">
        <span className="block text-[17px] font-extrabold leading-tight">{o.title}</span>
        <span className="mt-0.5 block text-[13px] text-brown">{o.desc}</span>
      </span>
      <AnimatePresence>{on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className={`grid h-7 w-7 place-items-center rounded-full bg-red text-cream ${tile ? 'absolute right-3 top-3' : 'relative ml-auto shrink-0'}`}><Check className="h-4 w-4" strokeWidth={3} /></motion.span>}</AnimatePresence>
    </motion.button>
  );
}

export default function Craving() {
  const { t, lang } = useI18n();
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [kind, setKind] = useState<'sweet' | 'savoury' | 'drink' | null>(null);
  const [flavours, setFlavours] = useState<string[]>([]);
  const [texture, setTexture] = useState<string | null>(null);
  const [budget, setBudget] = useState<number | 'any' | null>(null);
  const [revealing, setRevealing] = useState(false);
  const STEPS: readonly string[] = kind && kind !== 'sweet' ? KITCHEN_STEPS : FOOD_STEPS;
  const step = STEPS[i];

  const go = (n: number) => { if (n < 0 || n >= STEPS.length) return; setDir(n > i ? 1 : -1); setI(n); window.scrollTo({ top: 0 }); };
  const pickAndGo = (fn: () => void) => { fn(); setTimeout(() => { setDir(1); setI((x) => x + 1); window.scrollTo({ top: 0 }); }, 380); };
  useEffect(() => { if (step === 'result') { setRevealing(true); const id = setTimeout(() => setRevealing(false), 900); return () => clearTimeout(id); } }, [step]);

  const tags = kind && kind !== 'sweet' ? [] : [...flavours, ...(texture && texture !== 'either' ? [texture] : [])];
  const budgetF = typeof budget === 'number' ? budget : null;
  const pool = useMemo(() => dishes.filter((d) => d.tags.includes(kind ?? 'sweet')), [kind]);
  const results = useMemo(() => matchCravings(pool, { tags, diet: null, budgetPaise: budgetF }).slice(0, 5), [pool, tags.join(), budgetF]); // eslint-disable-line react-hooks/exhaustive-deps
  const kitchen = kind && kind !== 'sweet' ? pool : [];
  const reset = () => { setKind(null); setFlavours([]); setTexture(null); setBudget(null); setDir(-1); setI(0); };

  const O = (id: string, icon: React.ReactNode, tint: string, title?: string): Opt =>
    ({ id, icon, tint, title: title ?? t(`t_${id}` as Key), desc: t(`d_${id}` as Key) });
  const mid = 'h-20 w-20', big = 'mx-auto w-full max-w-[150px]';
  const can = (flavour: Flavour, size = mid) => <FoodArt art={{ kind: 'can', flavour }} className={size} />;
  const opts = {
    kind: [O('sweet', can('blueberry'), '#C9D6F5'), O('savoury', <FoodArt art={{ kind: 'burger' }} className={mid} />, '#FCE0AE'), O('drink', <FoodArt art={{ kind: 'coldcoffee' }} className={mid} />, '#BFDDF2')],
    flavour: [O('chocolatey', can('chocolate', big), '#F3CDB9'), O('fruity', can('strawberry', big), '#FBC5C9'), O('biscuity', can('biscoff', big), '#FAD9A4'), O('velvety', can('redvelvet', big), '#F9B9C3')],
    texture: [O('crunchy', can('kitkat'), '#F8BFAE'), O('creamy', can('chococup'), '#F0CFC6'), O('either', <I.Halves className="h-14 w-14" />, '#FFFBF7', t('either'))],
    budget: [
      { ...O('anybudget', <I.Infinity_ className="h-14 w-14" />, '#FFFBF7', t('any')), id: 'any' },
      ...[6000, 8000, 10000].map((p, k) => ({ id: String(p), title: `${t('under')} ${formatINR(p)}`, desc: '', icon: <I.Coins n={k + 1} className="h-14 w-14" />, tint: ['#FCE0AE', '#FBC5C9', '#BFDDF2'][k] })),
    ],
  };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-56px)] max-w-md flex-col px-4 pb-32">
      <Progress i={i} n={STEPS.length} onBack={() => go(i - 1)} />
      <div className="relative mt-6 flex-1 overflow-x-clip">
        <AnimatePresence mode="popLayout" custom={dir} initial={false}>
          <motion.section key={step} custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
            {step !== 'result' && <Q title={t(`cv_${step}` as Key)} sub={t(`cv_${step}_sub` as Key)} />}

            {step === 'kind' && (
              <div className="mt-6 grid gap-3">
                {opts.kind.map((o, k) => <OptionCard key={o.id} o={o} i={k} on={kind === o.id} onClick={() => pickAndGo(() => setKind(o.id as 'sweet' | 'savoury' | 'drink'))} />)}
              </div>
            )}
            {step === 'flavour' && (
              <div className="mt-6 grid grid-cols-2 gap-3">
                {opts.flavour.map((o, k) => <OptionCard key={o.id} o={o} i={k} tile on={flavours.includes(o.id)} onClick={() => setFlavours((s) => (s.includes(o.id) ? s.filter((x) => x !== o.id) : [...s, o.id]))} />)}
              </div>
            )}
            {step === 'texture' && (
              <div className="mt-6 grid gap-3">{opts.texture.map((o, k) => <OptionCard key={o.id} o={o} i={k} on={texture === o.id} onClick={() => pickAndGo(() => setTexture(o.id))} />)}</div>
            )}
            {step === 'budget' && (
              <div className="mt-6 grid grid-cols-2 gap-3">
                {opts.budget.map((o, k) => <OptionCard key={o.id} o={o} i={k} tile on={String(budget) === o.id} onClick={() => pickAndGo(() => setBudget(o.id === 'any' ? 'any' : Number(o.id)))} />)}
              </div>
            )}

            {step === 'result' && (
              <AnimatePresence mode="wait">
                {revealing ? (
                  <motion.div key="r" exit={{ opacity: 0, scale: 0.9 }} className="grid place-items-center py-24">
                    <motion.div animate={{ rotate: [0, -8, 8, -6, 6, 0] }} transition={{ duration: 0.9 }}><FoodArt art={{ kind: 'can', flavour: 'strawberry' }} className="h-40 w-40" /></motion.div>
                  </motion.div>
                ) : (
                  <motion.div key="res" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Q title={t('cv_result')} sub={t('cv_result_sub')} />
                    {kitchen.length ? (
                      <ul className="mt-6 grid grid-cols-2 gap-3">
                        {kitchen.map((d) => (
                          <li key={d.id} className="flex flex-col items-center gap-2 rounded-[26px] bg-paper p-4 text-center">
                            <Link to={`/menu/${d.slug}`} className="w-full"><span className="grid place-items-center rounded-[20px]" style={{ background: artBg(d) }}><DishArt dish={d} className="w-3/4 py-2" /></span><span className="mt-2 block font-display text-xl font-bold">{tx(d.name, lang)}</span></Link>
                            <span className="font-display text-lg font-bold">{formatINR(d.variants[0].pricePaise)}</span><AddButton variantId={d.variants[0].id} available={d.variants[0].available} />
                          </li>
                        ))}
                      </ul>
                    ) : results.length ? (
                      <>
                        <TopPick m={results[0]} budget={budgetF} />
                        {results.length > 1 && <h2 className="mt-7 text-sm font-extrabold uppercase tracking-wider text-brown">{t('also_great')}</h2>}
                        <ul className="mt-3 space-y-2.5">
                          {results.slice(1).map((m, k) => (
                            <motion.li key={m.dish.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + k * 0.08 }} className="card relative flex items-center gap-3 p-2.5">
                              <Link to={`/menu/${m.dish.slug}`} className="absolute inset-0" aria-label={tx(m.dish.name, lang)} />
                              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl" style={{ background: artBg(m.dish) }}><DishArt dish={m.dish} className="h-14 w-14" /></div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5"><DietMark diet={m.dish.diet} /><span className="truncate text-[14px] font-bold">{tx(m.dish.name, lang)}</span></div>
                                <div className="mt-0.5 text-[13px] font-extrabold">{formatINR(m.variant.pricePaise)} <span className="font-semibold text-brown">· {m.matched.map((x) => t(`t_${x}` as Key)).join(' · ')}</span></div>
                              </div>
                              <span className="relative z-10"><AddButton variantId={m.variant.id} available /></span>
                            </motion.li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <div className="card mt-6 p-6 text-center">
                        <FoodArt art={{ kind: 'can', flavour: 'chocolate' }} className="mx-auto h-24 w-24" />
                        <p className="mt-3 font-bold">{t('no_match')}</p>
                        <div className="mt-4 flex flex-wrap justify-center gap-2">
                          {budgetF && <button onClick={() => setBudget('any')} className="btn-ghost">{t('relax_budget')}</button>}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </motion.section>
        </AnimatePresence>
      </div>

      <div className="pb-safe fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-cream via-cream/95 to-cream/0 px-4 pt-6 md:pb-4">
        <div className="mx-auto max-w-md pb-3">
          {step === 'result' ? (
            <div className="flex gap-2">
              <button onClick={reset} className="btn-ghost"><RotateCcw className="h-4 w-4" />{t('start_over')}</button>
              <Link to="/menu" className="btn-red flex-1">{t('menu_all')}<ArrowRight className="h-5 w-5" /></Link>
            </div>
          ) : step === 'flavour' ? (
            flavours.length ? <Breathe on onClick={() => go(i + 1)}>{t('cont')}<ArrowRight className="h-5 w-5" /></Breathe>
              : <button onClick={() => go(i + 1)} className="btn w-full border border-line bg-paper/90 text-brown">{t('skip_step')}</button>
          ) : (
            <button onClick={() => go(i + 1)} className="btn w-full border border-line bg-paper/90 text-brown">{t('skip_step')}</button>
          )}
        </div>
      </div>
    </div>
  );
}

function TopPick({ m, budget }: { m: ReturnType<typeof matchCravings>[number]; budget: number | null }) {
  const { t, lang } = useI18n();
  return (
    <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 180, damping: 18 }}
      className="relative mt-5 overflow-hidden rounded-[28px] bg-red-deep p-5 text-cream">
      {/* rotating sun-ray abstract */}
      <motion.svg aria-hidden viewBox="-100 -100 200 200" className="absolute -right-16 -top-10 h-72 w-72 opacity-25" animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}>
        {Array.from({ length: 16 }, (_, k) => <path key={k} d="M0 0 L-7 -100 L7 -100Z" fill="#FFC766" transform={`rotate(${k * 22.5})`} />)}
      </motion.svg>
      <span aria-hidden className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-red opacity-70" />
      <div className="relative flex items-start justify-between">
        <span className="rounded-full bg-amber px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-char">{t('top_pick')}</span>
        <DietMark diet={m.dish.diet} />
      </div>
      <motion.div className="relative mx-auto h-44 w-52" initial={{ rotate: -10, scale: 0.7 }} animate={{ rotate: 0, scale: 1 }} transition={{ delay: 0.15, type: 'spring', stiffness: 150, damping: 12 }}>
        <DishArt dish={m.dish} className="h-full w-full drop-shadow-[0_18px_22px_rgba(0,0,0,.35)]" />
      </motion.div>
      <h3 className="h-display relative text-[26px] leading-tight">{tx(m.dish.name, lang)}</h3>
      <p className="relative mt-1 text-[13px] text-cream/80">{tx(m.dish.desc, lang)}</p>
      <div className="relative mt-3 flex flex-wrap gap-1.5">
        {m.matched.map((x) => <span key={x} className="rounded-full bg-cream/15 px-2.5 py-1 text-[12px] font-bold">✓ {t(`t_${x}` as Key)}</span>)}
        {budget && <span className="rounded-full bg-cream/15 px-2.5 py-1 text-[12px] font-bold">✓ {t('under')} {formatINR(budget)}</span>}
      </div>
      <div className="relative mt-4 flex items-center justify-between gap-2">
        <span className="text-2xl font-extrabold">{formatINR(m.variant.pricePaise)}<span className="ml-1.5 text-[12px] font-semibold text-cream/70">{tx(m.variant.label, lang)}</span></span>
        <div className="flex gap-2">
          <Link to={`/menu/${m.dish.slug}`} className="inline-flex h-10 items-center rounded-full border border-cream/30 px-4 text-[13px] font-bold">{t('view')}</Link>
          <AddButton variantId={m.variant.id} available />
        </div>
      </div>
    </motion.div>
  );
}
