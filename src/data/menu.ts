/**
 * MENU, transcribed from the shop's own boards (Dec 2026).
 * Dessert cans and cups: names and prices are exactly what the menu board shows.
 * Bites and sips: the cafe banner lists them without prices, so they carry `askPrice` and are never
 * addable to the tray. To launch one, remove `askPrice` and give it `single(id, rupees)`.
 * One more can (dark crumb with a black sandwich cookie) is on the board but its name and price were
 * hidden in the photo. Add it to MENU once the owner confirms both.
 */
export type Lang = 'en' | 'hi' | 'hinglish';
export type L10n = { en: string; hi?: string; hinglish?: string };
/** 'unknown' shows no veg / non-veg mark. The board does not state it, so nothing is claimed. */
export type Diet = 'veg' | 'nonveg' | 'unknown';
export type Flavour = 'chocolate' | 'strawberry' | 'blueberry' | 'kitkat' | 'biscoff' | 'chococup' | 'redvelvet';
export type Art =
  | { kind: 'can'; flavour: Flavour }
  | { kind: 'burger' } | { kind: 'momo' } | { kind: 'sandwich' } | { kind: 'pasta' } | { kind: 'coldcoffee' };

export interface Variant { id: string; label: L10n; pricePaise: number; available: boolean }
export interface Dish {
  id: string; slug: string; category: string; name: L10n; desc: L10n; diet: Diet;
  tags: string[]; aliases?: string[]; art: Art; variants: Variant[];
  /** Announced but not served yet: shown with a "Coming soon" badge, never addable. */
  comingSoon?: boolean;
  /** Served, but the price isn't published: shown with an "Ask price" WhatsApp link, never addable. */
  askPrice?: boolean;
  /** Real photo, e.g. /menu-photos/<slug>.webp. Falls back to the drawn illustration. */
  image?: string;
}
export interface Category { id: string; name: L10n; emoji: string; badge?: L10n }

export const categories: Category[] = [
  { id: 'cans', name: { en: 'Dessert cans', hi: 'डेज़र्ट कैन', hinglish: 'Dessert cans' }, emoji: '🥫' },
  { id: 'cups', name: { en: 'Dessert cups', hi: 'डेज़र्ट कप', hinglish: 'Dessert cups' }, emoji: '🍨' },
  { id: 'bites', name: { en: 'Cafe bites', hi: 'कैफ़े बाइट्स', hinglish: 'Cafe bites' }, emoji: '🍔' },
  { id: 'sips', name: { en: 'Sips', hi: 'ड्रिंक्स', hinglish: 'Sips' }, emoji: '🧋' },
];

const single = (id: string, rupees: number): Variant[] =>
  [{ id: `${id}-r`, label: { en: 'Regular', hi: 'रेगुलर', hinglish: 'Regular' }, pricePaise: rupees * 100, available: true }];
const unpriced = (id: string): Variant[] =>
  [{ id: `${id}-r`, label: { en: 'Regular', hi: 'रेगुलर', hinglish: 'Regular' }, pricePaise: 0, available: false }];

const MENU: Dish[] = [
  // ── DESSERT CANS ──
  { id: 'c1', slug: 'chocolate-overloaded', category: 'cans', diet: 'unknown', tags: ['sweet', 'chocolatey', 'crunchy'], aliases: ['choco', 'chocolate can'],
    name: { en: 'Chocolate Overloaded', hi: 'चॉकलेट ओवरलोडेड', hinglish: 'Chocolate Overloaded' },
    desc: { en: 'Chocolate on chocolate, with chunks on top.', hi: 'चॉकलेट पर चॉकलेट, ऊपर चॉकलेट के टुकड़े।', hinglish: 'Chocolate pe chocolate, upar chunks.' },
    art: { kind: 'can', flavour: 'chocolate' }, variants: single('c1', 99) },
  { id: 'c2', slug: 'strawberry-cream', category: 'cans', diet: 'unknown', tags: ['sweet', 'fruity', 'creamy'], aliases: ['strawberry can'],
    name: { en: 'Strawberry Cream', hi: 'स्ट्रॉबेरी क्रीम', hinglish: 'Strawberry Cream' },
    desc: { en: 'Red and white layers with strawberry on top.', hi: 'लाल-सफ़ेद परतें, ऊपर स्ट्रॉबेरी।', hinglish: 'Red aur white layers, upar strawberry.' },
    art: { kind: 'can', flavour: 'strawberry' }, variants: single('c2', 79) },
  { id: 'c3', slug: 'blueberry-bliss', category: 'cans', diet: 'unknown', tags: ['sweet', 'fruity', 'creamy', 'crunchy'], aliases: ['blueberry can'],
    name: { en: 'Blueberry Bliss', hi: 'ब्लूबेरी ब्लिस', hinglish: 'Blueberry Bliss' },
    desc: { en: 'Cream and dark berry layers, blueberries on top.', hi: 'क्रीम और बेरी की परतें, ऊपर ब्लूबेरी।', hinglish: 'Cream aur berry layers, upar blueberries.' },
    art: { kind: 'can', flavour: 'blueberry' }, variants: single('c3', 79) },
  { id: 'c4', slug: 'kitkat-crunch', category: 'cans', diet: 'unknown', tags: ['sweet', 'chocolatey', 'crunchy'], aliases: ['kit kat', 'kitkat can'],
    name: { en: 'KitKat Crunch', hi: 'किटकैट क्रंच', hinglish: 'KitKat Crunch' },
    desc: { en: 'Chocolate layers finished with KitKat.', hi: 'चॉकलेट की परतें, ऊपर किटकैट।', hinglish: 'Chocolate layers, upar KitKat.' },
    art: { kind: 'can', flavour: 'kitkat' }, variants: single('c4', 79) },
  { id: 'c5', slug: 'lotus-biscoff', category: 'cans', diet: 'unknown', tags: ['sweet', 'biscuity', 'crunchy'], aliases: ['biscoff', 'lotus can'],
    name: { en: 'Lotus Biscoff', hi: 'लोटस बिस्कॉफ़', hinglish: 'Lotus Biscoff' },
    desc: { en: 'Cream and Biscoff crumb, layer after layer.', hi: 'क्रीम और बिस्कॉफ़ क्रंब, परत दर परत।', hinglish: 'Cream aur Biscoff crumb, layer pe layer.' },
    art: { kind: 'can', flavour: 'biscoff' }, variants: single('c5', 99) },
  // ── DESSERT CUPS ──
  { id: 'd1', slug: 'chocolate-dessert-cup', category: 'cups', diet: 'unknown', tags: ['sweet', 'chocolatey', 'creamy'], aliases: ['choco cup'],
    name: { en: 'Chocolate Dessert Cup', hi: 'चॉकलेट डेज़र्ट कप', hinglish: 'Chocolate Dessert Cup' },
    desc: { en: 'The chocolate one, in a smaller cup.', hi: 'चॉकलेट वाला, छोटे कप में।', hinglish: 'Chocolate wala, chhote cup mein.' },
    art: { kind: 'can', flavour: 'chococup' }, variants: single('d1', 60) },
  { id: 'd2', slug: 'red-velvet-dessert-cup', category: 'cups', diet: 'unknown', tags: ['sweet', 'velvety', 'creamy'], aliases: ['red velvet'],
    name: { en: 'Red Velvet Dessert Cup', hi: 'रेड वेलवेट डेज़र्ट कप', hinglish: 'Red Velvet Dessert Cup' },
    desc: { en: 'Red velvet crumb between layers of cream.', hi: 'क्रीम की परतों के बीच रेड वेलवेट क्रंब।', hinglish: 'Cream layers ke beech red velvet crumb.' },
    art: { kind: 'can', flavour: 'redvelvet' }, variants: single('d2', 60) },
  // ── CAFE BITES (banner lists them, prices not published) ──
  { id: 'b1', slug: 'pasta', category: 'bites', diet: 'unknown', askPrice: true, tags: ['savoury'],
    name: { en: 'Pasta', hi: 'पास्ता', hinglish: 'Pasta' },
    desc: { en: 'Ask us what’s cooking today.', hi: 'आज क्या बन रहा है, हमसे पूछें।', hinglish: 'Aaj kya ban raha hai, humse poochho.' },
    art: { kind: 'pasta' }, variants: unpriced('b1') },
  { id: 'b2', slug: 'momos', category: 'bites', diet: 'unknown', askPrice: true, tags: ['savoury'], aliases: ['momo'],
    name: { en: 'Momos', hi: 'मोमोज़', hinglish: 'Momos' },
    desc: { en: 'Ask us for today’s types and prices.', hi: 'आज के मोमोज़ और दाम हमसे पूछें।', hinglish: 'Aaj ke types aur prices humse poochho.' },
    art: { kind: 'momo' }, variants: unpriced('b2') },
  { id: 'b3', slug: 'burgers', category: 'bites', diet: 'unknown', askPrice: true, tags: ['savoury'], aliases: ['burger'],
    name: { en: 'Burgers', hi: 'बर्गर', hinglish: 'Burgers' },
    desc: { en: 'Something savoury before the sweet.', hi: 'मीठे से पहले कुछ नमकीन।', hinglish: 'Meethe se pehle kuch namkeen.' },
    art: { kind: 'burger' }, variants: unpriced('b3') },
  { id: 'b4', slug: 'sandwiches', category: 'bites', diet: 'unknown', askPrice: true, tags: ['savoury'], aliases: ['sandwich'],
    name: { en: 'Sandwiches', hi: 'सैंडविच', hinglish: 'Sandwiches' },
    desc: { en: 'Ask us for today’s fillings.', hi: 'आज की फ़िलिंग हमसे पूछें।', hinglish: 'Aaj ki filling humse poochho.' },
    art: { kind: 'sandwich' }, variants: unpriced('b4') },
  // ── SIPS ──
  { id: 's1', slug: 'cold-coffee', category: 'sips', diet: 'unknown', askPrice: true, tags: ['drink'], aliases: ['coffee', 'iced coffee'],
    name: { en: 'Cold Coffee', hi: 'कोल्ड कॉफ़ी', hinglish: 'Cold Coffee' },
    desc: { en: 'The one on our banner, with a straw.', hi: 'हमारे बैनर वाली, स्ट्रॉ के साथ।', hinglish: 'Hamare banner wali, straw ke saath.' },
    art: { kind: 'coldcoffee' }, variants: unpriced('s1') },
];

/** Dish ids the owner confirms as best sellers. Empty = no "Most ordered" section is shown. */
export const POPULAR: string[] = [];
const rank = (id: string) => { const i = POPULAR.indexOf(id); return i < 0 ? Infinity : i; };
export const isPopular = (id: string) => POPULAR.includes(id);
export const dishes: Dish[] = [...MENU].sort((a, b) => (rank(a.id) === rank(b.id) ? 0 : rank(a.id) - rank(b.id)));
export const popularDishes = () => POPULAR.map((id) => dishes.find((d) => d.id === id)!).filter((d) => d && !d.comingSoon);
/** Everything with a published price, in board order. */
export const pricedDishes = () => dishes.filter((d) => !d.askPrice && !d.comingSoon);

export const dishById = (id: string) => dishes.find((d) => d.id === id);
export const dishBySlug = (slug: string) => dishes.find((d) => d.slug === slug);
export const findVariant = (variantId: string) => {
  for (const d of dishes) { const vv = d.variants.find((x) => x.id === variantId); if (vv) return { dish: d, variant: vv }; }
  return undefined;
};
export const tx = (l: L10n, lang: Lang) => l[lang] || l.en;
