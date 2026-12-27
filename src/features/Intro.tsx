import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CloudSign, FairyLights } from '../components/Scenery';
import { useI18n } from '../i18n/I18n';
import { business } from '../data/business';

/** Opening time: the fairy lights come on and the pink sign swings into place. Dismissible, under 2s, once per visit. */
export default function Intro({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  const { t, lang } = useI18n();
  useEffect(() => {
    const id = setTimeout(onDone, reduce ? 500 : 1900);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onDone();
    window.addEventListener('keydown', key);
    return () => { clearTimeout(id); window.removeEventListener('keydown', key); };
  }, [onDone, reduce]);

  return (
    <motion.div className="fixed inset-0 z-[60] grid place-items-center overflow-hidden bg-night"
      initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4 } }} onClick={onDone} role="dialog" aria-label={business.name}>
      <FairyLights intro className="absolute inset-x-0 top-0 h-full w-full" />
      <div className="relative flex w-full flex-col items-center px-6">
        <motion.div className="w-full max-w-[420px]" initial={reduce ? { opacity: 0 } : { y: -260, rotate: -7, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }}
          transition={reduce ? { duration: 0.2 } : { delay: 0.55, type: 'spring', stiffness: 170, damping: 13 }}>
          <CloudSign className="w-full" />
        </motion.div>
        <motion.p className="mt-5 font-display text-xl font-semibold text-cream" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.05 }}>{business.tagline[lang]}</motion.p>
      </div>
      <button onClick={(e) => { e.stopPropagation(); onDone(); }} className="absolute right-4 top-[max(16px,env(safe-area-inset-top))] rounded-full bg-cream/15 px-4 py-2.5 text-sm font-bold text-cream hover:bg-cream/25">{t('skip')}</button>
    </motion.div>
  );
}
