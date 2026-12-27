import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import type { Flavour } from '../data/menu';
import { useI18n } from '../i18n/I18n';
import type { Key } from '../i18n/strings';
import { Filling, GlassBack, GlassFront, LEVELS, LOOK, layerColor, surfaceY } from './CanArt';

const faceRx = (y: number, cup?: boolean) => (cup ? 73 - ((y - 50) / 146) * 24 : 64.5);

/**
 * A can you can actually dig into: every tap sends the spoon in and takes one layer off the top.
 * With `auto` it digs by itself until the guest touches it. Static under reduced motion (taps still work).
 */
export function DigCan({ flavour, auto, onFinished, className = '', dark }: { flavour: Flavour; auto?: boolean; onFinished?: () => void; className?: string; dark?: boolean }) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const id = useId().replace(/:/g, '');
  const [level, setLevel] = useState(0);
  const [scoop, setScoop] = useState(0);
  const [touched, setTouched] = useState(false);
  const busy = useRef(false);
  const timer = useRef(0);
  const l = LOOK[flavour];

  useEffect(() => { setLevel(0); setScoop(0); busy.current = false; return () => window.clearTimeout(timer.current); }, [flavour]);

  const dig = () => {
    if (busy.current) return;
    if (level >= LEVELS) { setLevel(0); setScoop(0); onFinished?.(); return; }
    busy.current = true;
    setScoop((s) => s + 1);
    timer.current = window.setTimeout(() => { setLevel((n) => n + 1); busy.current = false; }, reduce ? 0 : 430);
  };

  useEffect(() => {
    if (!auto || touched || reduce || !inView) return;
    const id2 = window.setTimeout(dig, level === 0 ? 2200 : level >= LEVELS ? 1600 : 1250);
    return () => window.clearTimeout(id2);
  }); // re-armed after every scoop

  const y = surfaceY(level);
  const taken = Math.max(0, scoop - 1);
  const caption = t(`dig_${level}` as Key);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button type="button" onClick={() => { setTouched(true); dig(); }} aria-label={`${t('dig_cta')}. ${caption}`} className="block h-full w-full cursor-pointer rounded-[32px] tap">
        <svg viewBox="0 -52 240 272" className="h-full w-full overflow-visible" aria-hidden>
          <ellipse cx="122" cy="207" rx="86" ry="9" fill="#2A0F12" opacity={dark ? 0.35 : 0.16} />
          <mask id={`dig-${id}`} maskUnits="userSpaceOnUse" x="0" y="-60" width="240" height="290">
            <rect x="0" y="-60" width="240" height="290" fill="#fff" />
            <motion.path d="M40 0 A80 14 0 0 0 200 0 V-320 H40Z" fill="#000" initial={false} animate={{ y: level ? y : -90 }} transition={reduce ? { duration: 0 } : { duration: 0.32, ease: 'easeOut' }} />
          </mask>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.g key={flavour} initial={reduce ? false : { y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0, transition: { duration: 0.16 } }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
              <GlassBack cup={l.cup} />
              <g mask={`url(#dig-${id})`}><Filling flavour={flavour} id={`d${id}${flavour}`} /></g>
              {level > 0 && (
                <motion.g initial={false} animate={{ y }} transition={reduce ? { duration: 0 } : { duration: 0.32, ease: 'easeOut' }}>
                  <ellipse cx="120" cy={level >= LEVELS ? 6 : 0} rx={faceRx(y, l.cup) - (level >= LEVELS ? 5 : 0)} ry={level >= LEVELS ? 10 : 13} fill={level >= LEVELS ? '#FFE9EC' : layerColor(l, level)} opacity={level >= LEVELS ? 0.28 : 1} />
                  {level < LEVELS && <ellipse cx={level % 2 ? 104 : 138} cy="1" rx="28" ry="7" fill="#2A0F12" opacity=".16" />}
                  {[[84, -3], [100, 5], [122, -6], [141, 4], [157, -2], [112, 1], [148, -7]].slice(0, level >= LEVELS ? 5 : 7).map(([x, dy], k) => <rect key={k} x={x} y={dy + (level >= LEVELS ? 6 : 0)} width="5" height="3.6" rx="1.2" fill={k % 2 ? l.crumb2 : l.crumb} transform={`rotate(${k * 41} ${x} ${dy})`} />)}
                </motion.g>
              )}
              <GlassFront cup={l.cup} />
            </motion.g>
          </AnimatePresence>
          {scoop > 0 && !reduce && (
            <motion.g key={`${flavour}-${scoop}`} initial={{ x: 236, y: -120, rotate: 28 }}
              animate={{ x: [236, 122, 116, 150, 268], y: [-120, surfaceY(taken) - 12, surfaceY(taken) + 12, surfaceY(taken) - 60, -150], rotate: [28, 14, -4, 6, 24] }}
              transition={{ duration: 1.1, times: [0, 0.32, 0.45, 0.66, 1], ease: 'easeInOut' }} style={{ originX: '0px', originY: '0px' }}>
              <path d="M4 -14 L34 -118 Q37 -127 44 -124 Q50 -121 47 -113 L12 -10Z" fill="#F3E4E2" />
              <path d="M8 -12 L41 -122 Q50 -121 47 -113 L12 -10Z" fill="#C9A9AB" />
              <ellipse rx="18" ry="22" transform="rotate(16)" fill="#F3E4E2" />
              <ellipse rx="13" ry="17" transform="rotate(16)" fill="#D9BDBE" />
              <motion.g initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 1, 1] }} transition={{ duration: 1.1, times: [0, 0.42, 0.46, 1] }}>
                <path d="M-17 4 Q-20 -14 -4 -20 Q12 -26 18 -8 Q22 10 4 18 Q-12 20 -17 4Z" fill={layerColor(l, taken)} />
                <path d="M-12 -6 Q-6 -19 8 -16 Q0 -14 -4 -6Z" fill={taken % 2 ? '#fff' : l.crumb2} opacity=".7" />
                {[[-8, 6], [4, 0], [9, 10], [-2, -9]].map(([cx, cy], k) => <circle key={k} cx={cx} cy={cy} r="2.4" fill={taken % 2 ? l.crumb : l.cream} opacity=".8" />)}
              </motion.g>
            </motion.g>
          )}
        </svg>
      </button>
      <div className="pointer-events-none absolute inset-x-0 -bottom-3 flex flex-col items-center gap-2">
        <AnimatePresence mode="wait">
          <motion.span key={`${flavour}${level}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.16 }}
            className="whitespace-nowrap rounded-full bg-paper px-4 py-1.5 font-display text-[15px] font-bold text-char shadow-card">{caption}</motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
