import type { BowlFill } from '../data/menu';

/* Extra drawings for the kitchen menu. Illustrations, NOT photos of actual dishes. */

export function Fries({ style }: { style: string }) {
  const sticks = [[70, -12], [84, -6], [96, -2], [108, 3], [120, -4], [132, 5], [144, 0], [156, 8], [168, 2], [90, 8], [150, -10], [114, 10]];
  return (
    <g>
      <ellipse cx="120" cy="212" rx="70" ry="7" fill="#000" opacity=".1" />
      {sticks.map(([x, r], i) => (
        <g key={i} transform={`rotate(${r} ${x} 120)`}>
          <rect x={x - 6} y={46 + (i % 4) * 10} width="12" height="110" rx="3" fill={style === 'honey' ? (i % 3 ? '#E9A23B' : '#D98A2B') : i % 3 ? '#F7C548' : '#F2B530'} stroke={style === 'honey' ? '#B76A1A' : '#D9951A'} strokeWidth="1.2" />
          {style === 'honey' && <><circle cx={x} cy={60 + (i % 4) * 10} r="1.4" fill="#fff" /><rect x={x - 3} y={74 + (i % 4) * 10} width="5" height="2" rx="1" fill="#C92B1C" /></>}
          {style === 'peri' && <><circle cx={x - 1} cy={62 + (i % 4) * 10} r="1.8" fill="#C92B1C" /><circle cx={x + 2} cy={76 + (i % 4) * 10} r="1.5" fill="#C92B1C" /></>}
        </g>
      ))}
      {style === 'cheesy' && <path d="M64 108 Q80 96 96 106 T128 104 T162 106 T180 104 L178 118 Q170 132 164 118 Q150 128 142 116 Q128 138 118 118 Q104 128 96 116 Q82 132 74 116 Z" fill="#F9C736" stroke="#E5A417" strokeWidth="1.5" />}
      <path d="M58 112 H182 L168 208 H72 Z" fill="#B3264F" />
      <path d="M58 112 H182 L180 126 H60 Z" fill="#7E1838" />
      <path d="M120 180 C98 166 100 146 112 146 Q119 146 120 153 Q121 146 128 146 C140 146 142 166 120 180Z" fill="#FFE4E9" />
    </g>
  );
}

const NOODLE_PATHS = Array.from({ length: 12 }, (_, k) => {
  const x = 52 + (k % 4) * 30 + (k % 3) * 4, y = 92 + Math.floor(k / 4) * 9;
  return `M${x} ${y} q8 -9 16 0 t16 0 t14 -1`;
});

const BOWL_BASE: Record<BowlFill, string> = {
  noodles: '#E9B865', chilligarlic: '#E0A050', friedrice: '#F3E1B0', maggi: '#F2C14E', cheesemaggi: '#F2C14E', soup: '#D9822B', noodlesoup: '#E3A04A',
  chole: '#9A4A1E', paneerrice: '#E0702A', manchurian: '#7A3418', chillipaneer: '#A8361C', pastawhite: '#F5E6C4', pastared: '#D8452A', dahi: '#FBF7EE',
};

export function Bowl({ fill }: { fill: BowlFill }) {
  const liquid = fill === 'soup' || fill === 'noodlesoup' || fill === 'dahi';
  const withRice = fill === 'chole' || fill === 'paneerrice';
  const noodles = fill === 'noodles' || fill === 'chilligarlic' || fill === 'maggi' || fill === 'cheesemaggi' || fill === 'noodlesoup';
  return (
    <g>
      <ellipse cx="120" cy="204" rx="78" ry="8" fill="#000" opacity=".1" />
      <path d="M24 104 H216 Q212 176 150 198 H90 Q28 176 24 104Z" fill="#FFFCF6" stroke="#E6D8CA" strokeWidth="2" />
      <path d="M34 140 Q120 160 206 140" stroke="#A23B55" strokeWidth="7" fill="none" opacity=".9" />
      <ellipse cx="120" cy="104" rx="96" ry="18" fill="#F1E6D6" />
      {liquid ? (
        <ellipse cx="120" cy="106" rx="86" ry="14" fill={BOWL_BASE[fill]} />
      ) : (
        <path d={withRice ? 'M34 106 Q70 70 120 76 Q170 70 206 106 Q120 122 34 106Z' : 'M34 106 Q60 58 120 62 Q180 58 206 106 Q120 124 34 106Z'} fill={BOWL_BASE[fill]} />
      )}
      {withRice && <>
        <path d="M120 106 Q130 70 170 72 Q200 80 206 106 Q160 118 120 106Z" fill="#FBF8F0" />
        {[[140, 86], [156, 80], [172, 88], [186, 96], [150, 98], [166, 100]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="4" ry="1.8" fill="#E9E1CE" transform={`rotate(${i * 30} ${x} ${y})`} />)}
      </>}
      {fill === 'manchurian' && [[62, 92], [86, 84], [110, 90], [134, 84], [158, 92], [98, 100], [146, 100], [122, 76]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="10" fill="#9C4A22" /><circle cx={x - 3} cy={y - 3} r="3" fill="#C77A45" opacity=".7" /></g>)}
      {fill === 'manchurian' && [[74, 78], [146, 74], [118, 98]].map(([x, y], i) => <rect key={i} x={x} y={y} width="10" height="3" rx="1.5" fill="#5DAA3A" />)}
      {fill === 'chillipaneer' && [[60, 88], [84, 80], [108, 90], [132, 80], [156, 88], [96, 98], [144, 98]].map(([x, y], i) => <rect key={i} x={x} y={y} width="14" height="11" rx="2.5" fill="#FBE9C9" stroke="#D9853A" strokeWidth="1.5" transform={`rotate(${i * 22} ${x + 7} ${y + 5})`} />)}
      {fill === 'chillipaneer' && [[74, 96, '#5DAA3A'], [120, 78, '#5DAA3A'], [168, 94, '#E0702A'], [100, 80, '#E8D25A'], [150, 76, '#5DAA3A']].map(([x, y, c], i) => <rect key={i} x={x as number} y={y as number} width="12" height="6" rx="2" fill={c as string} transform={`rotate(${i * 35} ${x} ${y})`} />)}
      {fill === 'chole' && [[56, 96], [70, 88], [84, 96], [96, 86], [64, 100], [90, 100], [104, 96]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#D9A25C" stroke="#8A4A1A" strokeWidth="1" />)}
      {fill === 'paneerrice' && [[54, 94], [74, 86], [92, 96], [66, 100], [100, 86]].map(([x, y], i) => <rect key={i} x={x} y={y} width="11" height="9" rx="2" fill="#FFF6E2" stroke="#E7C98E" strokeWidth="1" transform={`rotate(${i * 18} ${x} ${y})`} />)}
      {noodles && NOODLE_PATHS.map((d, i) => <path key={i} d={fill === 'noodlesoup' ? d.replace(/M(\d+) (\d+)/, (_m, a, b) => `M${a} ${+b + 12}`) : d} stroke={fill === 'maggi' || fill === 'cheesemaggi' ? '#E0A92B' : '#C98A36'} strokeWidth="3.5" strokeLinecap="round" fill="none" />)}
      {(fill === 'noodles' || fill === 'chilligarlic' || fill === 'friedrice' || fill === 'soup' || fill === 'noodlesoup' || fill === 'maggi') &&
        [[66, 88, '#5DAA3A'], [96, 80, '#E0702A'], [130, 84, '#5DAA3A'], [158, 90, '#D8352A'], [180, 96, '#E0702A'], [112, 98, '#9B2C6D']].map(([x, y, c], i) => <rect key={i} x={x as number} y={(y as number) + (liquid ? 14 : 0)} width="9" height="4" rx="2" fill={c as string} transform={`rotate(${i * 40} ${x} ${y})`} />)}
      {fill === 'friedrice' && Array.from({ length: 22 }, (_, i) => <ellipse key={i} cx={52 + (i * 37) % 140} cy={76 + (i * 13) % 26} rx="4" ry="1.8" fill="#FFF8E6" transform={`rotate(${i * 25} ${52 + (i * 37) % 140} ${76 + (i * 13) % 26})`} />)}
      {fill === 'chilligarlic' && [[70, 80], [104, 74], [140, 78], [170, 86]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.4" fill="#C92B1C" />)}
      {fill === 'cheesemaggi' && <path d="M48 90 Q70 78 92 88 T136 84 T188 90 L184 98 Q170 106 162 96 Q148 108 136 96 Q118 110 108 96 Q92 106 80 96 Q64 106 52 98Z" fill="#FBE28A" />}
      {(fill === 'pastawhite' || fill === 'pastared') && Array.from({ length: 12 }, (_, i) => {
        const x = 52 + (i * 41) % 132, y = 74 + (i * 17) % 26;
        return <rect key={i} x={x} y={y} width="16" height="7" rx="2" fill={fill === 'pastawhite' ? '#F2C46E' : '#F0B85C'} stroke="#C98A36" strokeWidth="1" transform={`rotate(${(i * 47) % 180} ${x + 8} ${y + 3})`} />;
      })}
      {(fill === 'pastawhite' || fill === 'pastared') && [[80, 72], [128, 70], [160, 84], [100, 94]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.2" fill="#3E8A2A" />)}
      {fill === 'dahi' && <path d="M84 106 q18 -10 36 0 t36 0" stroke="#EDE3CF" strokeWidth="3" fill="none" />}
      {(noodles && fill !== 'noodlesoup') && <g><path d="M200 30 L132 96" stroke="#8B5520" strokeWidth="5" strokeLinecap="round" /><path d="M212 36 L140 100" stroke="#A86A2C" strokeWidth="5" strokeLinecap="round" /></g>}
      {liquid && fill !== 'dahi' && <g stroke="#B79F86" strokeWidth="2.6" fill="none" strokeLinecap="round" opacity=".5"><path d="M96 70 q-7 -10 0 -20 q7 -10 0 -20" /><path d="M140 66 q-7 -10 0 -20 q7 -10 0 -20" /></g>}
    </g>
  );
}

const CUP: Record<string, string> = { chai: '#C08A54', masala: '#B07444', coffee: '#6B3E26', black: '#2E1A10', chocolate: '#4E2A18' };

export function Cup({ drink }: { drink: string }) {
  return (
    <g>
      <ellipse cx="120" cy="196" rx="92" ry="10" fill="#000" opacity=".1" />
      <ellipse cx="120" cy="184" rx="88" ry="18" fill="#FFFCF6" stroke="#E6D8CA" strokeWidth="2" />
      <ellipse cx="120" cy="180" rx="56" ry="10" fill="#F1E6D6" />
      <path d="M172 112 q34 0 34 26 t-34 26" stroke="#FFFCF6" strokeWidth="11" fill="none" />
      <path d="M172 112 q34 0 34 26 t-34 26" stroke="#E6D8CA" strokeWidth="2" fill="none" />
      <path d="M58 92 H182 L170 168 Q168 180 150 180 H90 Q72 180 70 168Z" fill="#FFFCF6" stroke="#E6D8CA" strokeWidth="2" />
      <path d="M62 116 H178" stroke="#A23B55" strokeWidth="6" />
      <ellipse cx="120" cy="92" rx="62" ry="12" fill={CUP[drink]} />
      {drink === 'coffee' && <ellipse cx="120" cy="92" rx="34" ry="6" fill="#C89B72" opacity=".8" />}
      {drink === 'chocolate' && [[104, 90], [120, 94], [134, 89]].map(([x, y], i) => <rect key={i} x={x} y={y - 3} width="9" height="6" rx="2" fill="#FFF6E8" />)}
      {drink === 'masala' && [[100, 90], [124, 94], [140, 89]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="3" ry="2" fill="#5E8A3A" />)}
      <g stroke="#B79F86" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".55"><path d="M100 66 q-8 -11 0 -22 q8 -11 0 -22" /><path d="M126 60 q-8 -11 0 -22 q8 -11 0 -22" /><path d="M150 66 q-8 -11 0 -22" /></g>
    </g>
  );
}

const MOJITO: Record<string, [string, string]> = { blueberry: ['#6C63C7', '#3D3796'], lemon: ['#E9D86A', '#B99B22'], strawberry: ['#EE7386', '#C2304A'] };

export function Mojito({ flavour }: { flavour: string }) {
  const [c, d] = MOJITO[flavour] ?? MOJITO.lemon;
  return (
    <g>
      <ellipse cx="120" cy="212" rx="52" ry="6" fill="#000" opacity=".1" />
      <path d="M138 70 L156 14" stroke="#9C3F55" strokeWidth="8" strokeLinecap="round" />
      <path d="M72 56 H168 L156 200 Q155 208 146 208 H94 Q85 208 84 200Z" fill="#fff" fillOpacity=".75" stroke="#DDE7E4" strokeWidth="2" />
      <path d="M75 82 H165 L156 198 Q155 204 146 204 H94 Q85 204 84 198Z" fill={c} opacity=".85" />
      {[[92, 90, 10], [122, 98, -14], [100, 128, 20], [130, 136, 6]].map(([x, y, r], i) => <rect key={i} x={x} y={y} width="24" height="24" rx="5" fill="#fff" opacity=".45" transform={`rotate(${r} ${x + 12} ${y + 12})`} />)}
      {[[104, 176], [136, 172], [118, 160]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill={d} />)}
      <path d="M96 60 q-14 -24 8 -30 q10 16 -2 30Z M110 58 q0 -26 22 -24 q2 20 -16 26Z" fill="#4E9A46" />
      <circle cx="74" cy="62" r="19" fill={flavour === 'strawberry' ? '#E2455E' : '#F2E27A'} stroke={d} strokeWidth="3" />
    </g>
  );
}
