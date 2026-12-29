import { memo, useId } from 'react';
import type { Flavour } from '../data/menu';

/**
 * The see-through dessert can, drawn in SVG from the shop's menu board. Illustration, not a photo.
 * Coordinates live in a 240 x 220 box. `level` 0 is a full can; each step takes one layer off the top.
 */
type Topping = 'chunks' | 'strawberry' | 'berries' | 'fingers' | 'biscuit' | 'flakes' | 'velvet';
export interface FlavourLook { crumb: string; crumb2: string; cream: string; dot: string; topping: Topping; tint: string; glow: string; cup?: boolean }
export const LOOK: Record<Flavour, FlavourLook> = {
  chocolate: { crumb: '#3A1B12', crumb2: '#5B2C1B', cream: '#E9B596', dot: '#2A120B', topping: 'chunks', tint: '#F3CDB9', glow: '#E9A184' },
  strawberry: { crumb: '#D62F3F', crumb2: '#EE5C63', cream: '#FFF1E4', dot: '#E8495A', topping: 'strawberry', tint: '#FBC5C9', glow: '#FF8E98' },
  blueberry: { crumb: '#33203F', crumb2: '#54356B', cream: '#FBEEE6', dot: '#4A2E5E', topping: 'berries', tint: '#C9D6F5', glow: '#93ABEA' },
  kitkat: { crumb: '#5A2016', crumb2: '#86301F', cream: '#EDA883', dot: '#4A170F', topping: 'fingers', tint: '#F8BFAE', glow: '#F28C74' },
  biscoff: { crumb: '#A9501F', crumb2: '#C97636', cream: '#FBE6CB', dot: '#B9652B', topping: 'biscuit', tint: '#FAD9A4', glow: '#F5B961' },
  oreo: { crumb: '#241A1A', crumb2: '#453433', cream: '#FBF3EA', dot: '#241A1A', topping: 'chunks', tint: '#DDD3D6', glow: '#B9A9AE' },
  chococup: { crumb: '#42190F', crumb2: '#6A2C1B', cream: '#F8D9CC', dot: '#3A160D', topping: 'flakes', tint: '#F0CFC6', glow: '#DE9A8A', cup: true },
  redvelvet: { crumb: '#9E1B2B', crumb2: '#C53342', cream: '#FFF0EC', dot: '#B52536', topping: 'velvet', tint: '#F9B9C3', glow: '#F47C90', cup: true },
};

const CX = 120;
export const LEVELS = 5;
/** Surface height of the dessert after n scoops. The last one is the empty bottom. */
export const surfaceY = (level: number) => 62 + level * 24.5;
const half = (y: number, cup?: boolean) => (cup ? 74 - ((y - 50) / 146) * 24 : 66);

function rng(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Crumbly layer edge, bowed like the front of a cylinder. */
function edge(y: number, seed: number, amp: number, reverse = false) {
  const r = rng(seed), pts: string[] = [];
  for (let k = 0; k <= 24; k++) {
    const x = 40 + (160 * k) / 24, u = Math.min(1, Math.abs(x - CX) / 72);
    pts.push(`${x.toFixed(1)} ${(y + 13 * Math.sqrt(1 - u * u) + (r() - 0.5) * amp).toFixed(1)}`);
  }
  if (reverse) pts.reverse();
  return pts.join(' L');
}
const layerPath = (k: number) => `M${edge(surfaceY(k), 31 + k * 7, k ? 7 : 0)} L${edge(surfaceY(k + 1) + (k === LEVELS - 1 ? 14 : 0), 31 + (k + 1) * 7, 7, true)} Z`;
const LAYERS = Array.from({ length: LEVELS }, (_, k) => layerPath(k));
const SPECKS = Array.from({ length: LEVELS }, (_, k) => {
  const r = rng(400 + k * 13);
  return Array.from({ length: 34 }, () => {
    const x = 48 + r() * 144, u = Math.min(1, Math.abs(x - CX) / 72);
    return { x, y: surfaceY(k) + 2 + r() * 22 + 13 * Math.sqrt(1 - u * u), s: 1 + r() * 2.1, a: r() };
  });
});
const TOP = (() => { const r = rng(77); return Array.from({ length: 46 }, () => { const a = r() * Math.PI * 2, d = Math.sqrt(r()); return { x: Math.cos(a) * d, y: Math.sin(a) * d, s: 1.8 + r() * 3, r: r() * 180, a: r() }; }).sort((a, b) => a.y - b.y); })();

export const isCrumb = (k: number) => k % 2 === 0;
export const layerColor = (l: FlavourLook, k: number) => (isCrumb(k) ? l.crumb : l.cream);

const Cube = ({ x, y, s, c, c2, r = 0 }: { x: number; y: number; s: number; c: string; c2: string; r?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-8 -3 L0 -8 L9 -4 L1 1Z" fill={c2} /><path d="M-8 -3 L1 1 L1 10 L-8 5Z" fill={c} /><path d="M1 1 L9 -4 L9 5 L1 10Z" fill={c} opacity=".8" />
  </g>
);
const Berry = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><circle r="9" fill="#26305F" /><path d="M-8 -4 A9 9 0 0 1 4 -8 A12 12 0 0 0 -8 -4Z" fill="#7C8FD6" /><path d="M-3.4 -3 L0 -5 L3.4 -3 L2 .6 L-2 .6Z" fill="#141A3A" /></g>
);
const Straw = ({ x, y, s = 1, r = 0 }: { x: number; y: number; s?: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0 13 C-13 5 -13 -9 -5 -10 Q0 -10 0 -7 Q0 -10 5 -10 C13 -9 13 5 0 13Z" fill="#DB2438" /><path d="M0 8 C-6 3 -6 -4 -2 -5 Q0 -4 2 -5 C6 -4 6 3 0 8Z" fill="#FF9AA0" />
    <path d="M-7 -10 L-2 -13 L0 -9 L3 -14 L7 -10 L0 -7Z" fill="#4E8F3A" />
  </g>
);
const Finger = ({ x, y, r, s = 1 }: { x: number; y: number; r: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><rect x="-6" y="-19" width="12" height="38" rx="2.5" fill="#6A2415" /><rect x="-3.4" y="-17" width="6.8" height="34" rx="2" fill="#93402A" /></g>
);
const Biscuit = ({ x, y, r, s = 1 }: { x: number; y: number; r: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x="-23" y="-12" width="46" height="24" rx="5" fill="#A9501F" stroke="#7F3813" strokeWidth="2" strokeDasharray="4 2.4" /><rect x="-17" y="-7" width="34" height="14" rx="4" fill="#C6702F" /><path d="M-10 0 H10" stroke="#8C421A" strokeWidth="2.4" strokeLinecap="round" />
  </g>
);

function Toppings({ l }: { l: FlavourLook }) {
  const y = surfaceY(0), rx = half(y, l.cup) - 7;
  const crumbs = l.topping === 'strawberry' ? ['#F6CFC2', '#E8495A'] : l.topping === 'berries' ? ['#E2A85C', '#33203F'] : [l.crumb, l.crumb2];
  return (
    <g>
      {TOP.map((p, k) => <rect key={k} x={CX + p.x * rx - p.s} y={y - 2 + p.y * 11 - p.s - (1 - p.x * p.x) * 5} width={p.s * 2.3} height={p.s * 1.8} rx="1.2" fill={crumbs[p.a > 0.5 ? 1 : 0]} transform={`rotate(${p.r} ${CX + p.x * rx} ${y - 2 + p.y * 11})`} />)}
      {l.topping === 'chunks' && <>{[[88, -4, 1.1, -10], [142, -5, 1.15, 14], [116, -15, 1.25, 4], [102, 2, 1, 20], [132, 3, 1.1, -14], [158, 1, .85, 8], [76, 1, .8, 0]].map(([x, dy, s, r], k) => <Cube key={k} x={x} y={y + dy} s={s} r={r} c="#4A2114" c2="#8A4A2C" />)}</>}
      {l.topping === 'strawberry' && <><Straw x={98} y={y - 6} r={-24} /><Straw x={140} y={y - 7} r={22} /><Straw x={119} y={y - 14} s={1.15} r={4} /><Straw x={78} y={y} s={.75} r={-50} /><Straw x={162} y={y} s={.75} r={46} /></>}
      {l.topping === 'berries' && <><Berry x={98} y={y - 7} /><Berry x={138} y={y - 8} /><Berry x={118} y={y - 15} s={1.12} /><Berry x={120} y={y + 1} /><Berry x={158} y={y - 1} s={.85} /></>}
      {l.topping === 'fingers' && <><Finger x={104} y={y - 18} r={-20} /><Finger x={124} y={y - 22} r={8} /><Cube x={148} y={y - 5} s={1.1} c="#5A2016" c2="#A2452D" /><Cube x={82} y={y - 2} s={1} r={14} c="#5A2016" c2="#A2452D" /><Cube x={122} y={y + 1} s={1} r={-12} c="#5A2016" c2="#A2452D" /></>}
      {l.topping === 'biscuit' && <><Biscuit x={138} y={y - 17} r={-62} /><Cube x={98} y={y - 5} s={.95} c="#A9501F" c2="#DB9250" /><Cube x={116} y={y - 1} s={.8} r={20} c="#A9501F" c2="#DB9250" /></>}
      {l.topping === 'flakes' && [[86, 0, 20], [104, -6, -30], [122, -8, 12], [140, -5, 50], [156, 0, -16], [112, 3, 70], [134, 4, -50]].map(([x, dy, r], k) => <path key={k} d="M-9 0 Q0 -7 9 0 Q0 -3 -9 0Z" fill={k % 2 ? '#7B3A24' : '#42190F'} stroke="#42190F" strokeWidth="1.6" transform={`translate(${x} ${y + dy}) rotate(${r})`} />)}
      {l.topping === 'velvet' && TOP.slice(0, 22).map((p, k) => <circle key={k} cx={CX + p.x * rx * 0.75} cy={y - 7 + p.y * 7} r={p.s * 0.95} fill={k % 3 ? '#C53342' : '#E8707C'} />)}
    </g>
  );
}

function Garnish({ l }: { l: FlavourLook }) {
  switch (l.topping) {
    case 'chunks': return <><Cube x={190} y={196} s={1.3} c="#3A1B12" c2="#7A4027" /><Cube x={206} y={200} s={1.05} r={12} c="#3A1B12" c2="#7A4027" /><Cube x={199} y={184} s={1} r={-8} c="#3A1B12" c2="#7A4027" /></>;
    case 'strawberry': return <><Straw x={190} y={194} s={1.35} r={-24} /><Straw x={210} y={196} s={1.15} r={24} /></>;
    case 'berries': return <><Berry x={188} y={198} s={1.15} /><Berry x={208} y={199} s={1.05} /><Berry x={198} y={184} s={1} /></>;
    case 'fingers': return <><Finger x={194} y={194} r={64} s={1.1} /><Finger x={202} y={200} r={82} s={1.1} /></>;
    case 'biscuit': return <Biscuit x={196} y={194} r={-10} s={1.15} />;
    case 'flakes': return <><Cube x={190} y={198} s={1.05} c="#42190F" c2="#7B3A24" /><Cube x={205} y={200} s={.85} r={16} c="#42190F" c2="#7B3A24" /></>;
    default: return <g fill="#C53342"><circle cx="184" cy="201" r="4" /><circle cx="194" cy="203" r="3" /><circle cx="202" cy="199" r="2.4" /><circle cx="190" cy="195" r="2.6" fill="#E8707C" /></g>;
  }
}

const canBody = (cup?: boolean) => cup
  ? 'M46 50 L70 192 Q71 208 120 210 Q169 208 170 192 L194 50Z'
  : 'M54 50 V194 A66 15 0 0 0 186 194 V50Z';

/** Everything inside the glass, clipped to it. Split out so the dig-in can mask it. */
export const Filling = memo(function Filling({ flavour, id, tops = true }: { flavour: Flavour; id: string; tops?: boolean }) {
  const l = LOOK[flavour];
  return (
    <>
      <clipPath id={`in-${id}`}><path d={canBody(l.cup)} /></clipPath>
      <g clipPath={`url(#in-${id})`}>
        {LAYERS.map((d, k) => (
          <g key={k}>
            <path d={d} fill={layerColor(l, k)} stroke={layerColor(l, k)} strokeWidth="1.5" />
            {SPECKS[k].map((p, j) => <circle key={j} cx={p.x} cy={p.y} r={p.s * (isCrumb(k) ? 1.15 : 0.75)} fill={isCrumb(k) ? (p.a > 0.72 ? l.cream : l.crumb2) : l.dot} opacity={isCrumb(k) ? (p.a > 0.72 ? 0.55 : 0.95) : p.a > 0.55 ? 0.7 : 0} />)}
          </g>
        )).reverse()}
        <path d="M40 40 H78 V220 H40Z" fill="#fff" opacity=".1" /><path d="M160 40 H200 V220 H160Z" fill="#2A0F12" opacity=".13" />
      </g>
      {tops && <><ellipse cx={CX} cy={surfaceY(0)} rx={half(surfaceY(0), l.cup) - 1} ry="13" fill={l.topping === 'strawberry' || l.topping === 'velvet' ? l.cream : l.crumb2} /><Toppings l={l} /></>}
    </>
  );
});

export function GlassBack({ cup }: { cup?: boolean }) {
  return <path d={canBody(cup)} fill="#fff" fillOpacity=".34" />;
}
export function GlassFront({ cup }: { cup?: boolean }) {
  const rim = cup ? 78 : 66;
  return (
    <g fill="none">
      <path d={canBody(cup)} stroke="#fff" strokeOpacity=".75" strokeWidth="2.4" />
      <path d={cup ? 'M62 74 L78 178' : 'M66 76 V180'} stroke="#fff" strokeOpacity=".62" strokeWidth="6" strokeLinecap="round" />
      <path d={cup ? 'M74 76 L80 116' : 'M77 80 V122'} stroke="#fff" strokeOpacity=".4" strokeWidth="3" strokeLinecap="round" />
      <path d={cup ? 'M176 82 L164 168' : 'M177 80 V176'} stroke="#fff" strokeOpacity=".32" strokeWidth="3" strokeLinecap="round" />
      <path d={`M${CX - rim} 50 A${rim} 15 0 0 0 ${CX + rim} 50`} stroke="#fff" strokeOpacity=".95" strokeWidth="4" strokeLinecap="round" />
      <path d={`M${CX - rim} 50 A${rim} 15 0 0 1 ${CX + rim} 50`} stroke="#fff" strokeOpacity=".55" strokeWidth="2.5" />
    </g>
  );
}

export const CanArt = memo(function CanArt({ flavour, garnish = true }: { flavour: Flavour; garnish?: boolean }) {
  const l = LOOK[flavour];
  const id = useId().replace(/:/g, '');
  return (
    <g>
      <ellipse cx="124" cy="208" rx="88" ry="8" fill="#3A1B12" opacity=".18" />
      <GlassBack cup={l.cup} />
      <Filling flavour={flavour} id={id} />
      <GlassFront cup={l.cup} />
      {garnish && <Garnish l={l} />}
    </g>
  );
});
