import { useState } from 'react';
import type { Art, Dish } from '../data/menu';
import { CanArt, LOOK } from './CanArt';
import { Bowl, Cup, Fries, Mojito } from './KitchenArt';

/* Stylised brand illustrations, NOT photos of actual dishes. Solid fills only: shared gradient ids across inline SVGs render black on iOS Safari. */

const PATTY: Record<string, string> = { veg: '#7A4A22', paneer: '#E9B865', chicken: '#B9692B', double: '#5A2D1C', cheese: '#7A4A22' };
const BURGER_LAYERS = ['bunBottom', 'sauce', 'patty', 'cheese', 'tomato', 'lettuce', 'bunTop'] as const;
type BurgerLayer = (typeof BURGER_LAYERS)[number];
function lettucePath() {
  let d = 'M24 124';
  for (let x = 24; x < 216; x += 16) d += ` Q${x + 8} ${x % 32 === 24 ? 110 : 120} ${x + 16} 118`;
  return d + ' L210 132 Q120 138 30 132 Z';
}
const LETTUCE = lettucePath();
function BurgerLayerG({ layer, patty = 'veg', spicy }: { layer: BurgerLayer; patty?: string; spicy?: boolean }) {
  switch (layer) {
    case 'bunTop':
      return (
        <g>
          <path d="M30 112 C30 62 70 36 120 36 C170 36 210 62 210 112 Q210 120 202 120 H38 Q30 120 30 112Z" fill="#E6A552" />
          <path d="M31 100 Q120 122 209 100 L210 112 Q210 120 202 120 H38 Q30 120 30 112Z" fill="#C97A2C" opacity=".55" />
          <path d="M60 70 C76 52 98 46 116 46" stroke="#fff" strokeOpacity=".35" strokeWidth="8" strokeLinecap="round" fill="none" />
          {[[80, 66, -20], [104, 56, 10], [132, 58, -10], [156, 68, 25], [118, 80, 0], [90, 88, 30], [146, 88, -25], [170, 92, 10], [66, 94, -10]].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx="5" ry="2.6" fill="#FFF1D2" transform={`rotate(${r} ${x} ${y})`} />
          ))}
        </g>
      );
    case 'lettuce':
      return <path d={LETTUCE} fill="#5DAA3A" stroke="#3E8A2A" strokeWidth="2" strokeLinejoin="round" />;
    case 'tomato':
      return (
        <g>
          <rect x="36" y="128" width="168" height="11" rx="5.5" fill="#D8352A" />
          <rect x="48" y="130" width="40" height="4" rx="2" fill="#F26B57" opacity=".7" />
          <rect x="130" y="130" width="50" height="4" rx="2" fill="#F26B57" opacity=".7" />
        </g>
      );
    case 'cheese':
      return <path d="M30 138 H210 L202 147 L192 160 L182 147 H152 L142 164 L132 147 H76 L64 160 L54 147 Z" fill="#F6B92B" stroke="#E29A12" strokeWidth="1.5" strokeLinejoin="round" />;
    case 'patty':
      return (
        <g>
          <rect x="32" y="144" width="176" height="27" rx="13.5" fill={PATTY[patty] ?? PATTY.veg} />
          <rect x="40" y="147" width="160" height="6" rx="3" fill="#fff" opacity=".12" />
          {[50, 72, 96, 118, 140, 164, 186].map((x, i) => <circle key={x} cx={x} cy={160 + (i % 2) * 4} r="2" fill="#000" opacity=".18" />)}
          {spicy && [60, 104, 150, 190].map((x) => <circle key={x} cx={x} cy={152} r="2.2" fill="#E5351F" />)}
        </g>
      );
    case 'sauce':
      return <path d="M40 168 Q60 178 80 170 T120 171 T160 170 T200 168 V174 H40Z" fill="#F4E3B8" />;
    case 'bunBottom':
      return (
        <g>
          <path d="M36 174 H204 Q211 174 211 181 V185 Q211 206 186 206 H54 Q29 206 29 185 V181 Q29 174 36 174Z" fill="#DB9447" />
          <path d="M30 190 Q120 200 210 190 Q208 206 186 206 H54 Q32 206 30 190Z" fill="#B8691F" opacity=".5" />
          <rect x="40" y="178" width="160" height="5" rx="2.5" fill="#fff" opacity=".18" />
        </g>
      );
  }
}
function Burger({ patty }: { patty?: string }) {
  return (
    <g>
      <ellipse cx="120" cy="212" rx="96" ry="7" fill="#3A1B12" opacity=".14" />
      {BURGER_LAYERS.map((l) => <BurgerLayerG key={l} layer={l} patty={patty} />)}
    </g>
  );
}

const MOMO_FILL: Record<string, [string, string]> = { steamed: ['#FBF3E4', '#E3D3B8'], gravy: ['#FBF3E4', '#E3D3B8'], butter: ['#F8EBC8', '#DCC48E'], fried: ['#EDB55E', '#C9862E'], peri: ['#EDB55E', '#C9862E'], kurkure: ['#DC9238', '#A7631C'], tandoori: ['#D46A3A', '#9D3C1C'] };
function Dumpling({ x, y, s = 1, style }: { x: number; y: number; s?: number; style: string }) {
  const [f, st] = MOMO_FILL[style];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-30 12 C-32 -10 -14 -26 0 -30 C14 -26 32 -10 30 12 Q0 22 -30 12Z" fill={f} stroke={st} strokeWidth="2" />
      {[-18, -9, 0, 9, 18].map((dx) => <path key={dx} d={`M${dx * 1.1} 8 Q${dx * 0.5} -12 0 -28`} stroke={st} strokeWidth="1.6" fill="none" opacity=".8" />)}
      <path d="M-4 -30 Q0 -38 5 -31" stroke={st} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <ellipse cx="-12" cy="-6" rx="5" ry="9" fill="#fff" opacity={style === 'steamed' || style === 'gravy' ? 0.5 : style === 'butter' ? 0.7 : 0.2} transform="rotate(25 -12 -6)" />
      {style === 'butter' && <path d="M-22 4 Q-8 -4 6 2 T26 0" stroke="#F6C445" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity=".85" />}
      {style === 'peri' && [[-14, -2], [-4, -14], [8, -4], [16, 4], [-18, 8], [2, 6], [12, -16], [-8, 0]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="1.7" fill="#C92B1C" />)}
      {style === 'kurkure' && [[-14, 0], [-4, -12], [8, -2], [16, 6], [-20, 8], [2, 8], [12, -14]].map(([a, b], i) => <rect key={i} x={a} y={b} width="4" height="3" rx="1" fill="#F7D28C" transform={`rotate(${i * 30} ${a} ${b})`} />)}
      {style === 'tandoori' && [[-12, -4], [6, -10], [14, 4], [-4, 6]].map(([a, b], i) => <path key={i} d={`M${a} ${b} l8 -3`} stroke="#4A1A0C" strokeWidth="2.5" strokeLinecap="round" opacity=".7" />)}
    </g>
  );
}
function Momo({ style }: { style: string }) {
  return (
    <g>
      <ellipse cx="120" cy="170" rx="104" ry="34" fill="#F4EDE2" stroke="#E2D4C2" strokeWidth="2" />
      <ellipse cx="120" cy="166" rx="88" ry="24" fill="#FFFDF8" />
      {style === 'gravy' && <path d="M44 166 Q60 140 120 142 Q182 140 196 166 Q170 188 120 188 Q66 188 44 166Z" fill="#F4EAD2" stroke="#E6D6B2" strokeWidth="2" />}
      <g><ellipse cx="190" cy="150" rx="22" ry="10" fill="#7E1A12" /><ellipse cx="190" cy="148" rx="18" ry="7" fill="#D7381F" /><circle cx="184" cy="147" r="1.6" fill="#F7B26B" /><circle cx="194" cy="149" r="1.4" fill="#F7B26B" /></g>
      <Dumpling x={80} y={150} style={style} /><Dumpling x={126} y={156} s={1.08} style={style} /><Dumpling x={102} y={128} s={0.92} style={style} /><Dumpling x={146} y={128} s={0.88} style={style} />
      {(style === 'steamed' || style === 'butter' || style === 'gravy') && <g stroke="#B79F86" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity=".45"><path d="M92 88 q-8 -10 0 -20 q8 -10 0 -20" /><path d="M124 92 q-8 -10 0 -20 q8 -10 0 -20" /><path d="M156 96 q-8 -10 0 -20" /></g>}
    </g>
  );
}

function Sandwich() {
  return (
    <g>
      <ellipse cx="120" cy="200" rx="92" ry="8" fill="#000" opacity=".1" />
      <path d="M30 180 L120 70 L210 180 Z" fill="#E0A65A" stroke="#B87A35" strokeWidth="3" strokeLinejoin="round" />
      <path d="M30 180 L210 180 L206 192 H34 Z" fill="#5DAA3A" />
      <path d="M36 188 H204" stroke="#F6B92B" strokeWidth="6" />
      <path d="M34 194 H206 L200 204 H40Z" fill="#E7B06A" stroke="#B87A35" strokeWidth="2" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${70 + i * 26} 160 L${94 + i * 20} 118`} stroke="#8B5520" strokeWidth="5" strokeLinecap="round" opacity=".55" />)}
    </g>
  );
}

function Pasta() {
  return (
    <g>
      <ellipse cx="120" cy="204" rx="80" ry="8" fill="#3A1B12" opacity=".14" />
      <path d="M36 104 Q70 52 120 56 Q172 52 204 104Z" fill="#E2543A" />
      {Array.from({ length: 17 }, (_, i) => {
        const x = 52 + ((i * 41) % 128), y = 72 + ((i * 17) % 28);
        return <g key={i} transform={`rotate(${(i * 47) % 180} ${x + 11} ${y + 5})`}><rect x={x} y={y} width="24" height="10" rx="3" fill="#F7CD7C" stroke="#D99B45" strokeWidth="1.4" /><path d={`M${x + 5} ${y + 3} h14`} stroke="#FBE3AE" strokeWidth="2" strokeLinecap="round" /></g>;
      })}
      {[[84, 70], [128, 62], [164, 80], [104, 88], [146, 94]].map(([x, y], i) => <path key={i} d="M-7 0 Q0 -7 7 0 Q0 7 -7 0Z" fill="#4E8F3A" transform={`translate(${x} ${y}) rotate(${i * 38})`} />)}
      <path d="M22 102 H218 Q214 178 152 200 H88 Q26 178 22 102Z" fill="#FFF8F3" />
      <path d="M168 104 H218 Q214 178 152 200 H128 Q172 172 168 104Z" fill="#E9A3B4" opacity=".28" />
      <path d="M30 136 Q120 158 210 136" stroke="#E9A3B4" strokeWidth="8" fill="none" />
    </g>
  );
}

function ColdCoffee() {
  return (
    <g>
      <ellipse cx="120" cy="212" rx="58" ry="7" fill="#3A1B12" opacity=".16" />
      <path d="M130 84 L148 8 L164 4" stroke="#4A251B" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M72 84 H168 L156 202 Q155 210 147 210 H93 Q85 210 84 202Z" fill="#A66B45" />
      <path d="M74 104 Q98 118 120 106 T166 108 L163 138 Q140 150 118 138 T77 134Z" fill="#D9A77D" />
      <path d="M80 160 Q100 150 122 162 T160 158 L156 202 Q155 210 147 210 H93 Q85 210 84 202Z" fill="#6E3D27" />
      <path d="M68 84 Q64 60 88 58 Q92 38 118 44 Q140 34 152 54 Q176 58 172 84Z" fill="#FFF8F3" />
      <path d="M88 66 Q104 56 118 66 T150 62" stroke="#5B2C1B" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M144 96 H167 L156 202 Q155 210 147 210 H132Z" fill="#2A0F12" opacity=".14" />
      <path d="M84 98 L94 194" stroke="#fff" strokeOpacity=".5" strokeWidth="6" strokeLinecap="round" />
      <rect x="64" y="80" width="112" height="8" rx="4" fill="#fff" fillOpacity=".85" />
    </g>
  );
}

export function FoodArt({ art, className, title }: { art: Art; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 240 220" className={className} role="img" aria-label={title ?? 'Illustration'}>
      {art.kind === 'can' && <CanArt flavour={art.flavour} />}
      {art.kind === 'combo' && art.flavours.map((f, i, all) => { const k = all.length === 2 ? 0.62 : 0.47; return <g key={f} transform={`translate(${all.length === 2 ? -14 + i * 106 : -14 + i * 76} ${214 * (1 - k) - 4}) scale(${k})`}><CanArt flavour={f} garnish={false} /></g>; })}
      {art.kind === 'burger' && <Burger patty={art.patty} />}
      {art.kind === 'momo' && <Momo style={art.style ?? 'steamed'} />}
      {art.kind === 'sandwich' && <Sandwich />}
      {art.kind === 'pasta' && <Pasta />}
      {art.kind === 'coldcoffee' && <ColdCoffee />}
      {art.kind === 'fries' && <Fries style={art.style} />}
      {art.kind === 'bowl' && <Bowl fill={art.fill} />}
      {art.kind === 'cup' && <Cup drink={art.drink} />}
      {art.kind === 'mojito' && <Mojito flavour={art.flavour} />}
    </svg>
  );
}

/** Flat backdrop behind a dish: cans take their flavour's colour, the rest their section's. */
export const artBg = (d: Pick<Dish, 'art' | 'category'>) => (d.art.kind === 'can' ? LOOK[d.art.flavour].tint : d.art.kind === 'combo' ? '#FBC5C9' : ['coffee', 'tea', 'beverages'].includes(d.category) ? '#BFDDF2' : '#FCE0AE');

/** A dish's picture: the real photo when there is one, otherwise the drawn SVG (also if the photo fails to load). */
export function DishArt({ dish, className = '', title, eager }: { dish: Pick<Dish, 'art' | 'image' | 'name'>; className?: string; title?: string; eager?: boolean }) {
  const [broken, setBroken] = useState(false);
  if (!dish.image || broken) return <FoodArt art={dish.art} className={className} title={title} />;
  return (
    <img src={dish.image} alt={title ?? dish.name.en} width={640} height={480} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false}
      onError={() => setBroken(true)} className={`object-contain ${className}`} />
  );
}
