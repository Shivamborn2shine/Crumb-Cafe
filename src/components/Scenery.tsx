import { memo } from 'react';

/* The cafe itself, drawn: the fairy-light canopy, the flower vines and the pink cloud sign. */

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Strings of bulbs that fan out from one point (behind the can) towards the viewer, like the real canopy. */
const ENDS = [-560, -380, -200, -30, 140, 330, 870, 1060, 1230, 1400, 1580, 1760];
const STRINGS = ENDS.map((ex, i) => {
  const fx = 600 + (i - 5.5) * 9, fy = 470, ey = -60 + Math.abs(i - 5.5) * 26, sag = 30 + Math.abs(i - 5.5) * 7;
  const at = (t: number) => ({ x: lerp(fx, ex, t), y: lerp(fy, ey, t) + sag * 4 * t * (1 - t) * 0.5 });
  const mid = at(0.5);
  return {
    d: `M${fx} ${fy} Q${2 * mid.x - (fx + ex) / 2} ${2 * mid.y - (fy + ey) / 2} ${ex} ${ey}`,
    bulbs: [0.12, 0.2, 0.29, 0.39, 0.5, 0.62, 0.75, 0.89].map((t, k) => ({ ...at(t), r: 1.6 + t * t * 7, g: (k + i) % 3 })),
  };
});
export const FairyLights = memo(function FairyLights({ className = '', intro }: { className?: string; intro?: boolean }) {
  return (
    <svg viewBox="0 0 1200 640" preserveAspectRatio="xMidYMin slice" className={className} aria-hidden>
      {STRINGS.map((s, i) => <path key={i} d={s.d} stroke="#7C4A45" strokeWidth="1.6" fill="none" />)}
      {[0, 1, 2].map((g) => (
        <g key={g} className={intro ? 'bulbs-on' : 'bulbs'} style={{ animationDelay: `${intro ? 0.15 + g * 0.28 : g * -1.3}s` }}>
          {STRINGS.flatMap((s, i) => s.bulbs.filter((b) => b.g === g).map((b, k) => (
            <g key={`${i}-${k}`}><circle cx={b.x} cy={b.y} r={b.r * 3.4} fill="#FFC766" opacity=".1" /><circle cx={b.x} cy={b.y} r={b.r * 1.9} fill="#FFC766" opacity=".25" /><circle cx={b.x} cy={b.y} r={b.r} fill="#FFF1CC" /></g>
          )))}
        </g>
      ))}
    </svg>
  );
});

/** Hanging wisteria, in the three colours on the cafe wall. */
const VINES = [
  { x: 10, n: 17, c: 0 }, { x: 34, n: 11, c: 1 }, { x: 60, n: 20, c: 0 }, { x: 88, n: 9, c: 2 }, { x: 112, n: 14, c: 1 }, { x: 140, n: 8, c: 0 }, { x: 166, n: 6, c: 2 }, { x: 190, n: 4, c: 0 },
];
const PETAL = [['#F08FA6', '#FFB9C7', '#D96A86'], ['#6FA9E3', '#A9D0F5', '#4C86C6'], ['#FFF3EE', '#FFFFFF', '#F3D3D3']];
export const Vines = memo(function Vines({ className = '', flip }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 -8 220 330" className={className} style={flip ? { transform: 'scaleX(-1)' } : undefined} aria-hidden>
      {VINES.map((v, i) => (
        <g key={i} className="sway" style={{ animationDelay: `${i * -0.9}s`, transformOrigin: `${v.x}px -8px` }}>
          <path d={`M${v.x} -8 q4 ${v.n * 7} 0 ${v.n * 14.5}`} stroke="#3F7A3A" strokeWidth="1.6" fill="none" />
          {[0.12, 0.34, 0.58].map((t, k) => <path key={k} d="M0 0 Q9 -9 20 -2 Q11 8 0 0Z" fill={k % 2 ? '#5E9A48' : '#3F7A3A'} transform={`translate(${v.x} ${t * v.n * 14.5}) rotate(${k % 2 ? 150 : 28})`} />)}
          {Array.from({ length: v.n }, (_, k) => {
            const s = 1.15 - (k / v.n) * 0.62, side = k % 2 ? 1 : -1, p = PETAL[v.c];
            return (
              <g key={k} transform={`translate(${v.x + side * 5.5 * s + Math.sin(k * 1.7) * 1.5} ${10 + k * 14}) rotate(${side * (18 + ((k * 23) % 30))}) scale(${s})`}>
                <path d="M0 -2 C-11 -12 -14 2 -5 6 C-2 8 2 8 5 6 C14 2 11 -12 0 -2Z" fill={p[k % 3 === 0 ? 1 : 0]} /><path d="M-4 4 Q0 14 4 4 Q0 1 -4 4Z" fill={p[2]} />
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
});

const CLOUD = 'M96 214 C40 214 14 184 26 152 C2 128 22 88 62 92 C70 56 118 44 146 66 C168 26 232 18 262 52 C296 20 356 30 374 66 C412 48 452 72 450 106 C492 108 506 152 478 172 C478 204 446 216 416 214Z';
export const Heart = () => (
  <g fill="none" stroke="#2F1613" strokeLinecap="round" strokeLinejoin="round">
    <path d="M0 16 C-20 2 -20 -14 -10 -16 C-4 -17 0 -12 1 -7 C4 -14 10 -18 16 -14 C24 -8 14 6 0 16Z" strokeWidth="5" /><path d="M2 -25 V-34 M16 -23 L22 -31 M26 -13 L35 -17 M-13 -25 L-18 -32" strokeWidth="4" />
  </g>
);
/** The pink sign on the wall. `mark` draws the small logo: cloud and heart only. */
export function CloudSign({ className = '', mark }: { className?: string; mark?: boolean }) {
  return (
    <svg viewBox="0 20 510 204" className={className} role="img" aria-label="Coco Crumb, canned desserts">
      <path d={CLOUD} fill="#C9758A" transform="translate(0 6)" /><path d={CLOUD} fill="#EBA6B8" />
      {mark ? <g transform="translate(248 140) scale(2.6)"><Heart /></g> : (
        <>
          <g transform="translate(250 80) scale(.95)"><Heart /></g>
          <text x="252" y="157" textAnchor="middle" fill="#2F1613" fontSize="67" fontWeight="700" fontFamily="'Grandstander Variable', cursive" letterSpacing="-1">Coco Crumb</text>
          <text x="252" y="190" textAnchor="middle" fill="#2F1613" fontSize="20" fontWeight="600" fontFamily="'Grandstander Variable', cursive" letterSpacing="2.5">CANNED DESSERTS</text>
          <path d="M92 183 H136 M368 183 H412" stroke="#2F1613" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/** Scalloped cloud bank that joins two colour bands. */
export function CloudEdge({ color, className = '', flip }: { color: string; className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 1200 60" preserveAspectRatio="xMidYMin slice" className={`block h-8 w-full sm:h-[5vw] ${className}`} style={flip ? { transform: 'scaleY(-1)' } : undefined} aria-hidden>
      <path d="M0 60 V34 C30 6 84 4 116 28 C150 -4 222 -6 262 24 C292 2 340 4 366 26 C404 -8 486 -8 524 22 C560 0 606 2 634 26 C670 -6 744 -6 784 24 C814 4 866 4 892 26 C930 -8 1006 -6 1046 24 C1080 2 1140 4 1200 34 V60Z" fill={color} />
    </svg>
  );
}
