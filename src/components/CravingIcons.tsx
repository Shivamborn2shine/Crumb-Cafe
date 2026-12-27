/* Hand-built vector icons for the Craving flow. Flat, warm, readable at 40–64px. */
type P = { className?: string };
const S = ({ children, className = 'h-14 w-14' }: { children: React.ReactNode; className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden>{children}</svg>
);

export const Halves = ({ className }: P) => (
  <S className={className}>
    <path d="M32 10 a22 22 0 0 0 0 44Z" fill="#F2B530" /><path d="M32 10 a22 22 0 0 1 0 44Z" fill="#FBF3E4" stroke="#D8C6A8" strokeWidth="2" />
    <path d="M18 24 l4 4 M14 34 l5 1 M20 42 l3 -3" stroke="#D9951A" strokeWidth="2.5" strokeLinecap="round" />
  </S>
);
export const Coins = ({ n, className }: P & { n: number }) => (
  <S className={className}>
    <g transform="translate(32 38) scale(1.45) translate(-32 -40)">
    {Array.from({ length: n }, (_, k) => (
      <g key={k} transform={`translate(${(k - (n - 1) / 2) * 12} ${-k * 4})`}>
        <ellipse cx="32" cy="44" rx="16" ry="6" fill="#C98710" /><rect x="16" y="34" width="32" height="10" fill="#C98710" />
        <ellipse cx="32" cy="34" rx="16" ry="6" fill="#F6B92B" stroke="#E8A417" strokeWidth="1.5" />
        <text x="32" y="37.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#8C5A06">₹</text>
      </g>
    ))}
    </g>
  </S>
);
export const Infinity_ = ({ className }: P) => (
  <S className={className}>
    <path d="M8 32 c0 -11 13 -14 24 0 s24 11 24 0 -13 -14 -24 0 -24 11 -24 0Z" fill="none" stroke="#B3264F" strokeWidth="7" strokeLinecap="round" />
  </S>
);
