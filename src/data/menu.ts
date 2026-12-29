/**
 * MENU, transcribed from Coco Crumb's two printed cards (main menu + combo menu, Dec 2026).
 * Names and prices are exactly what the cards show. The two mousses have no printed price, so they
 * carry `askPrice` and are never addable to the tray.
 * diet: 'nonveg' where the card says Non-Veg, 'veg' where the card says Veg or it is plainly vegetarian.
 * Everything else is 'unknown' and shows no mark until the owner confirms (e.g. egg in the desserts).
 */
export type Lang = 'en' | 'hi' | 'hinglish';
export type L10n = { en: string; hi?: string; hinglish?: string };
/** 'unknown' shows no veg / non-veg mark. The board does not state it, so nothing is claimed. */
export type Diet = 'veg' | 'nonveg' | 'unknown';
export type Flavour = 'chocolate' | 'strawberry' | 'blueberry' | 'kitkat' | 'biscoff' | 'oreo' | 'chococup' | 'redvelvet';
export type BowlFill = 'manchurian' | 'chillipaneer' | 'noodles' | 'chilligarlic' | 'friedrice' | 'maggi' | 'cheesemaggi' | 'soup' | 'noodlesoup' | 'chole' | 'paneerrice' | 'pastawhite' | 'pastared' | 'dahi';
export type Art =
  | { kind: 'can'; flavour: Flavour } | { kind: 'combo'; flavours: Flavour[] }
  | { kind: 'burger'; patty?: 'veg' | 'chicken' | 'double' } | { kind: 'momo'; style?: 'steamed' | 'butter' | 'fried' | 'kurkure' | 'gravy' }
  | { kind: 'sandwich' } | { kind: 'pasta' } | { kind: 'coldcoffee' } | { kind: 'fries'; style: 'salted' | 'peri' | 'cheesy' }
  | { kind: 'bowl'; fill: BowlFill } | { kind: 'cup'; drink: 'chai' | 'masala' | 'coffee' } | { kind: 'mojito'; flavour: 'blueberry' | 'lemon' | 'strawberry' };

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
  { id: 'cans', name: { en: 'Dessert cans', hi: 'डेज़र्ट कैन', hinglish: 'Dessert cans' }, emoji: '🍰' },
  { id: 'combos', name: { en: 'Combos', hi: 'कॉम्बो डील', hinglish: 'Combos' }, emoji: '💝' },
  { id: 'momos', name: { en: 'Momo', hi: 'मोमो', hinglish: 'Momo' }, emoji: '🥟' },
  { id: 'burgers', name: { en: 'Burgers', hi: 'बर्गर', hinglish: 'Burgers' }, emoji: '🍔' },
  { id: 'fries', name: { en: 'Fries', hi: 'फ्राइज़', hinglish: 'Fries' }, emoji: '🍟' },
  { id: 'pasta', name: { en: 'Pasta', hi: 'पास्ता', hinglish: 'Pasta' }, emoji: '🍝' },
  { id: 'maggi', name: { en: 'Maggi', hi: 'मैगी', hinglish: 'Maggi' }, emoji: '🍜' },
  { id: 'sandwiches', name: { en: 'Sandwiches', hi: 'सैंडविच', hinglish: 'Sandwiches' }, emoji: '🥪' },
  { id: 'coffee', name: { en: 'Coffee', hi: 'कॉफ़ी', hinglish: 'Coffee' }, emoji: '☕' },
  { id: 'tea', name: { en: 'Tea', hi: 'चाय', hinglish: 'Tea' }, emoji: '🫖' },
  { id: 'beverages', name: { en: 'Beverages', hi: 'ठंडे पेय', hinglish: 'Beverages' }, emoji: '🍹' },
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
  { id: 'c2', slug: 'strawberry-crumb', category: 'cans', diet: 'unknown', tags: ['sweet', 'fruity', 'creamy'], aliases: ['strawberry can'],
    name: { en: 'Strawberry Crumb', hi: 'स्ट्रॉबेरी क्रम्ब', hinglish: 'Strawberry Crumb' },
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
  { id: 'c5', slug: 'biscoff-bliss', category: 'cans', diet: 'unknown', tags: ['sweet', 'biscuity', 'crunchy'], aliases: ['biscoff', 'lotus can'],
    name: { en: 'Biscoff Bliss', hi: 'बिस्कॉफ़ ब्लिस', hinglish: 'Biscoff Bliss' },
    desc: { en: 'Cream and Biscoff crumb, layer after layer.', hi: 'क्रीम और बिस्कॉफ़ क्रंब, परत दर परत।', hinglish: 'Cream aur Biscoff crumb, layer pe layer.' },
    art: { kind: 'can', flavour: 'biscoff' }, variants: single('c5', 99) },
  { id: 'c6', slug: 'oreo-crunch', category: 'cans', diet: 'unknown', tags: ['sweet', 'chocolatey', 'crunchy'], aliases: ['oreo can', 'cookie'],
    name: { en: 'Oreo Crunch', hi: 'ओरियो क्रंच', hinglish: 'Oreo Crunch' },
    desc: { en: 'Dark Oreo crumb and cream, layer by layer.', hi: 'ओरियो क्रंब और क्रीम की परतें।', hinglish: 'Oreo crumb aur cream, layer pe layer.' },
    art: { kind: 'can', flavour: 'oreo' }, variants: single('c6', 79) },
  { id: 'd2', slug: 'red-velvet-mousse', category: 'cans', diet: 'unknown', askPrice: true, tags: ['sweet', 'velvety', 'creamy'], aliases: ['red velvet', 'red velvet cup'],
    name: { en: 'Red Velvet Mousse', hi: 'रेड वेलवेट मूस', hinglish: 'Red Velvet Mousse' },
    desc: { en: 'Ask us if it’s on today.', hi: 'आज है या नहीं, हमसे पूछें।', hinglish: 'Aaj hai ya nahi, humse poochho.' },
    art: { kind: 'can', flavour: 'redvelvet' }, variants: unpriced('d2') },
  { id: 'd1', slug: 'chocolate-mousse', category: 'cans', diet: 'unknown', askPrice: true, tags: ['sweet', 'chocolatey', 'creamy'], aliases: ['choco cup', 'chocolate cup'],
    name: { en: 'Chocolate Mousse', hi: 'चॉकलेट मूस', hinglish: 'Chocolate Mousse' },
    desc: { en: 'Ask us if it’s on today.', hi: 'आज है या नहीं, हमसे पूछें।', hinglish: 'Aaj hai ya nahi, humse poochho.' },
    art: { kind: 'can', flavour: 'chococup' }, variants: unpriced('d1') },
  // ── COMBOS ──
  { id: 'k1', slug: 'coco-duo', category: 'combos', diet: 'unknown', tags: [],
    name: { en: 'Coco Duo', hi: 'कोको डुओ', hinglish: 'Coco Duo' },
    desc: { en: 'Any 2 regular desserts. Tell us your flavours at checkout.', hi: 'कोई भी 2 रेगुलर डेज़र्ट। चेकआउट पर फ़्लेवर बताएँ।', hinglish: 'Any 2 regular desserts. Tell us your flavours at checkout.' },
    art: { kind: 'combo', flavours: ['strawberry', 'chocolate'] }, variants: single('k1', 149) },
  { id: 'k2', slug: 'try-3-flavours', category: 'combos', diet: 'unknown', tags: [],
    name: { en: 'Try 3 Flavours', hi: 'ट्राई 3 फ़्लेवर', hinglish: 'Try 3 Flavours' },
    desc: { en: 'Three dessert flavours. Tell us which at checkout.', hi: 'तीन डेज़र्ट फ़्लेवर। चेकआउट पर बताएँ।', hinglish: 'Three dessert flavours. Tell us which at checkout.' },
    art: { kind: 'combo', flavours: ['strawberry', 'chocolate', 'blueberry'] }, variants: single('k2', 219) },
  // ── MOMOS ──
  { id: 'm1', slug: 'steamed-momo', category: 'momos', diet: 'unknown', tags: ['savoury'],
    name: { en: 'Steamed Momo', hi: 'स्टीम्ड मोमो', hinglish: 'Steamed Momo' },
    desc: { en: 'Steamed momos.', hi: 'स्टीम्ड मोमो।', hinglish: 'Steamed momos.' },
    art: { kind: 'momo', style: 'steamed' }, variants: single('m1', 80) },
  { id: 'm3', slug: 'fried-momo', category: 'momos', diet: 'unknown', tags: ['savoury'],
    name: { en: 'Fried Momo', hi: 'फ्राइड मोमो', hinglish: 'Fried Momo' },
    desc: { en: 'Fried momos.', hi: 'तले हुए मोमो।', hinglish: 'Fried momos.' },
    art: { kind: 'momo', style: 'fried' }, variants: single('m3', 100) },
  { id: 'm2', slug: 'non-veg-momo', category: 'momos', diet: 'nonveg', tags: ['savoury'],
    name: { en: 'Non-Veg Momo', hi: 'नॉन-वेज मोमो', hinglish: 'Non-Veg Momo' },
    desc: { en: 'Non-veg momos.', hi: 'नॉन-वेज मोमो।', hinglish: 'Non-veg momos.' },
    art: { kind: 'momo', style: 'steamed' }, variants: single('m2', 100) },
  { id: 'm4', slug: 'non-veg-fried-momo', category: 'momos', diet: 'nonveg', tags: ['savoury'],
    name: { en: 'Non-Veg Fried Momo', hi: 'नॉन-वेज फ्राइड मोमो', hinglish: 'Non-Veg Fried Momo' },
    desc: { en: 'Fried non-veg momos.', hi: 'तले हुए नॉन-वेज मोमो।', hinglish: 'Fried non-veg momos.' },
    art: { kind: 'momo', style: 'fried' }, variants: single('m4', 110) },
  { id: 'm5', slug: 'kurkure-momo', category: 'momos', diet: 'unknown', tags: ['savoury'],
    name: { en: 'Kurkure Momo', hi: 'कुरकुरे मोमो', hinglish: 'Kurkure Momo' },
    desc: { en: 'Crunchy kurkure-style momos.', hi: 'कुरकुरे स्टाइल मोमो।', hinglish: 'Crunchy kurkure-style momos.' },
    art: { kind: 'momo', style: 'kurkure' }, variants: single('m5', 130) },
  { id: 'm6', slug: 'gravy-momo', category: 'momos', diet: 'unknown', tags: ['savoury'],
    name: { en: 'Gravy Momo', hi: 'ग्रेवी मोमो', hinglish: 'Gravy Momo' },
    desc: { en: 'Momos in gravy.', hi: 'ग्रेवी में मोमो।', hinglish: 'Momos in gravy.' },
    art: { kind: 'momo', style: 'gravy' }, variants: single('m6', 100) },
  { id: 'm7', slug: 'cheese-momo', category: 'momos', diet: 'unknown', tags: ['savoury'],
    name: { en: 'Cheese Momo', hi: 'चीज़ मोमो', hinglish: 'Cheese Momo' },
    desc: { en: 'Cheese momos.', hi: 'चीज़ मोमो।', hinglish: 'Cheese momos.' },
    art: { kind: 'momo', style: 'butter' }, variants: single('m7', 140) },
  // ── BURGERS ──
  { id: 'b1', slug: 'veg-burger', category: 'burgers', diet: 'veg', tags: ['savoury'],
    name: { en: 'Veg Burger', hi: 'वेज बर्गर', hinglish: 'Veg Burger' },
    desc: { en: 'Classic veg burger.', hi: 'क्लासिक वेज बर्गर।', hinglish: 'Classic veg burger.' },
    art: { kind: 'burger', patty: 'veg' }, variants: single('b1', 50) },
  { id: 'b2', slug: 'loaded-burger', category: 'burgers', diet: 'unknown', tags: ['savoury'],
    name: { en: 'Loaded Burger', hi: 'लोडेड बर्गर', hinglish: 'Loaded Burger' },
    desc: { en: 'Loaded burger.', hi: 'लोडेड बर्गर।', hinglish: 'Loaded burger.' },
    art: { kind: 'burger', patty: 'double' }, variants: single('b2', 80) },
  { id: 'b3', slug: 'non-veg-burger', category: 'burgers', diet: 'nonveg', tags: ['savoury'],
    name: { en: 'Non-Veg Burger', hi: 'नॉन-वेज बर्गर', hinglish: 'Non-Veg Burger' },
    desc: { en: 'Non-veg burger.', hi: 'नॉन-वेज बर्गर।', hinglish: 'Non-veg burger.' },
    art: { kind: 'burger', patty: 'chicken' }, variants: single('b3', 70) },
  { id: 'b4', slug: 'cheese-burger', category: 'burgers', diet: 'unknown', tags: ['savoury'],
    name: { en: 'Cheese Burger', hi: 'चीज़ बर्गर', hinglish: 'Cheese Burger' },
    desc: { en: 'Burger with cheese.', hi: 'चीज़ वाला बर्गर।', hinglish: 'Burger with cheese.' },
    art: { kind: 'burger', patty: 'veg' }, variants: single('b4', 65) },
  { id: 'b5', slug: 'burger-pocket', category: 'burgers', diet: 'unknown', tags: ['savoury'],
    name: { en: 'Burger Pocket', hi: 'बर्गर पॉकेट', hinglish: 'Burger Pocket' },
    desc: { en: 'Burger pocket.', hi: 'बर्गर पॉकेट।', hinglish: 'Burger pocket.' },
    art: { kind: 'sandwich' }, variants: single('b5', 45) },
  // ── FRIES ──
  { id: 'f1', slug: 'fries', category: 'fries', diet: 'veg', tags: ['savoury'],
    name: { en: 'Fries', hi: 'फ्राइज़', hinglish: 'Fries' },
    desc: { en: 'Classic fries.', hi: 'क्लासिक फ्राइज़।', hinglish: 'Classic fries.' },
    art: { kind: 'fries', style: 'salted' }, variants: single('f1', 70) },
  { id: 'f2', slug: 'peri-peri-fries', category: 'fries', diet: 'veg', tags: ['savoury'],
    name: { en: 'Peri Peri Fries', hi: 'पेरी पेरी फ्राइज़', hinglish: 'Peri Peri Fries' },
    desc: { en: 'Fries with peri peri.', hi: 'पेरी पेरी फ्राइज़।', hinglish: 'Fries with peri peri.' },
    art: { kind: 'fries', style: 'peri' }, variants: single('f2', 80) },
  { id: 'f3', slug: 'loaded-fries-bowl', category: 'fries', diet: 'unknown', tags: ['savoury'],
    name: { en: 'Loaded Fries Bowl', hi: 'लोडेड फ्राइज़ बाउल', hinglish: 'Loaded Fries Bowl' },
    desc: { en: 'A bowl of loaded fries.', hi: 'लोडेड फ्राइज़ का बाउल।', hinglish: 'A bowl of loaded fries.' },
    art: { kind: 'fries', style: 'cheesy' }, variants: single('f3', 130) },
  { id: 'f4', slug: 'cheesy-fries', category: 'fries', diet: 'veg', tags: ['savoury'],
    name: { en: 'Cheesy Fries', hi: 'चीज़ी फ्राइज़', hinglish: 'Cheesy Fries' },
    desc: { en: 'Fries with cheese.', hi: 'चीज़ वाली फ्राइज़।', hinglish: 'Fries with cheese.' },
    art: { kind: 'fries', style: 'cheesy' }, variants: single('f4', 100) },
  // ── PASTA ──
  { id: 's1', slug: 'white-sauce-pasta', category: 'pasta', diet: 'unknown', tags: ['savoury'],
    name: { en: 'White Sauce Pasta', hi: 'व्हाइट सॉस पास्ता', hinglish: 'White Sauce Pasta' },
    desc: { en: 'Pasta in white sauce.', hi: 'व्हाइट सॉस में पास्ता।', hinglish: 'Pasta in white sauce.' },
    art: { kind: 'bowl', fill: 'pastawhite' }, variants: single('s1', 160) },
  { id: 's2', slug: 'red-sauce-pasta', category: 'pasta', diet: 'unknown', tags: ['savoury'],
    name: { en: 'Red Sauce Pasta', hi: 'रेड सॉस पास्ता', hinglish: 'Red Sauce Pasta' },
    desc: { en: 'Pasta in red sauce.', hi: 'रेड सॉस में पास्ता।', hinglish: 'Pasta in red sauce.' },
    art: { kind: 'bowl', fill: 'pastared' }, variants: single('s2', 140) },
  // ── MAGGI ──
  { id: 'g1', slug: 'veg-maggi', category: 'maggi', diet: 'veg', tags: ['savoury'],
    name: { en: 'Veg Maggi', hi: 'वेज मैगी', hinglish: 'Veg Maggi' },
    desc: { en: 'Maggi with vegetables.', hi: 'सब्ज़ियों वाली मैगी।', hinglish: 'Maggi with vegetables.' },
    art: { kind: 'bowl', fill: 'maggi' }, variants: single('g1', 60) },
  { id: 'g2', slug: 'plain-maggi', category: 'maggi', diet: 'veg', tags: ['savoury'],
    name: { en: 'Plain Maggi', hi: 'प्लेन मैगी', hinglish: 'Plain Maggi' },
    desc: { en: 'Plain Maggi.', hi: 'सादी मैगी।', hinglish: 'Plain Maggi.' },
    art: { kind: 'bowl', fill: 'maggi' }, variants: single('g2', 40) },
  { id: 'g3', slug: 'cheese-maggi', category: 'maggi', diet: 'veg', tags: ['savoury'],
    name: { en: 'Cheese Maggi', hi: 'चीज़ मैगी', hinglish: 'Cheese Maggi' },
    desc: { en: 'Maggi with cheese.', hi: 'चीज़ वाली मैगी।', hinglish: 'Maggi with cheese.' },
    art: { kind: 'bowl', fill: 'cheesemaggi' }, variants: single('g3', 70) },
  // ── SANDWICHES ──
  { id: 'w1', slug: 'veg-sandwich', category: 'sandwiches', diet: 'veg', tags: ['savoury'],
    name: { en: 'Veg Sandwich', hi: 'वेज सैंडविच', hinglish: 'Veg Sandwich' },
    desc: { en: 'Veg sandwich.', hi: 'वेज सैंडविच।', hinglish: 'Veg sandwich.' },
    art: { kind: 'sandwich' }, variants: single('w1', 60) },
  { id: 'w2', slug: 'cheese-sandwich', category: 'sandwiches', diet: 'unknown', tags: ['savoury'],
    name: { en: 'Cheese Sandwich', hi: 'चीज़ सैंडविच', hinglish: 'Cheese Sandwich' },
    desc: { en: 'Cheese sandwich.', hi: 'चीज़ सैंडविच।', hinglish: 'Cheese sandwich.' },
    art: { kind: 'sandwich' }, variants: single('w2', 80) },
  { id: 'w3', slug: 'jumbo-sandwich', category: 'sandwiches', diet: 'unknown', tags: ['savoury'],
    name: { en: 'Jumbo Sandwich', hi: 'जंबो सैंडविच', hinglish: 'Jumbo Sandwich' },
    desc: { en: 'A bigger sandwich.', hi: 'बड़ा सैंडविच।', hinglish: 'A bigger sandwich.' },
    art: { kind: 'sandwich' }, variants: single('w3', 120) },
  // ── COFFEE ──
  { id: 'e1', slug: 'hot-coffee', category: 'coffee', diet: 'veg', tags: ['drink'],
    name: { en: 'Hot Coffee', hi: 'हॉट कॉफ़ी', hinglish: 'Hot Coffee' },
    desc: { en: 'Hot coffee.', hi: 'गरम कॉफ़ी।', hinglish: 'Hot coffee.' },
    art: { kind: 'cup', drink: 'coffee' }, variants: single('e1', 40) },
  { id: 'e2', slug: 'cold-coffee', category: 'coffee', diet: 'veg', tags: ['drink'],
    name: { en: 'Cold Coffee', hi: 'कोल्ड कॉफ़ी', hinglish: 'Cold Coffee' },
    desc: { en: 'Chilled coffee.', hi: 'ठंडी कॉफ़ी।', hinglish: 'Chilled coffee.' },
    art: { kind: 'coldcoffee' }, variants: single('e2', 70) },
  { id: 'e3', slug: 'chocolate-cold-coffee', category: 'coffee', diet: 'veg', tags: ['drink'],
    name: { en: 'Chocolate Cold Coffee', hi: 'चॉकलेट कोल्ड कॉफ़ी', hinglish: 'Chocolate Cold Coffee' },
    desc: { en: 'Cold coffee with chocolate.', hi: 'चॉकलेट वाली कोल्ड कॉफ़ी।', hinglish: 'Cold coffee with chocolate.' },
    art: { kind: 'coldcoffee' }, variants: single('e3', 80) },
  { id: 'e4', slug: 'paste-coffee', category: 'coffee', diet: 'veg', tags: ['drink'],
    name: { en: 'Paste Coffee', hi: 'पेस्ट कॉफ़ी', hinglish: 'Paste Coffee' },
    desc: { en: 'Paste coffee.', hi: 'पेस्ट कॉफ़ी।', hinglish: 'Paste coffee.' },
    art: { kind: 'cup', drink: 'coffee' }, variants: single('e4', 60) },
  { id: 'e5', slug: 'coco-cold-coffee', category: 'coffee', diet: 'veg', tags: ['drink'],
    name: { en: 'Coco Cold Coffee', hi: 'कोको कोल्ड कॉफ़ी', hinglish: 'Coco Cold Coffee' },
    desc: { en: 'Our own cold coffee.', hi: 'हमारी अपनी कोल्ड कॉफ़ी।', hinglish: 'Our own cold coffee.' },
    art: { kind: 'coldcoffee' }, variants: single('e5', 69) },
  // ── TEA ──
  { id: 'p2', slug: 'masala-tea', category: 'tea', diet: 'veg', tags: ['drink'],
    name: { en: 'Masala Tea', hi: 'मसाला चाय', hinglish: 'Masala Tea' },
    desc: { en: 'Masala tea.', hi: 'मसाला चाय।', hinglish: 'Masala tea.' },
    art: { kind: 'cup', drink: 'masala' }, variants: single('p2', 25) },
  { id: 'p1', slug: 'regular-tea', category: 'tea', diet: 'veg', tags: ['drink'],
    name: { en: 'Regular Tea', hi: 'रेगुलर चाय', hinglish: 'Regular Tea' },
    desc: { en: 'Regular tea.', hi: 'रेगुलर चाय।', hinglish: 'Regular tea.' },
    art: { kind: 'cup', drink: 'chai' }, variants: single('p1', 20) },
  // ── BEVERAGES ──
  { id: 'v1', slug: 'blueberry-drink', category: 'beverages', diet: 'veg', tags: ['drink'],
    name: { en: 'Blueberry', hi: 'ब्लूबेरी', hinglish: 'Blueberry' },
    desc: { en: 'Chilled blueberry drink.', hi: 'ठंडा ब्लूबेरी ड्रिंक।', hinglish: 'Chilled blueberry drink.' },
    art: { kind: 'mojito', flavour: 'blueberry' }, variants: single('v1', 60) },
  { id: 'v2', slug: 'ginger-lemon-mojito', category: 'beverages', diet: 'veg', tags: ['drink'],
    name: { en: 'Ginger & Lemon Mojito', hi: 'जिंजर लेमन मोहितो', hinglish: 'Ginger & Lemon Mojito' },
    desc: { en: 'Ginger and lemon mojito.', hi: 'अदरक-नींबू मोहितो।', hinglish: 'Ginger and lemon mojito.' },
    art: { kind: 'mojito', flavour: 'lemon' }, variants: single('v2', 70) },
  { id: 'v3', slug: 'strawberry-mojito', category: 'beverages', diet: 'veg', tags: ['drink'],
    name: { en: 'Strawberry Mojito', hi: 'स्ट्रॉबेरी मोहितो', hinglish: 'Strawberry Mojito' },
    desc: { en: 'Strawberry mojito.', hi: 'स्ट्रॉबेरी मोहितो।', hinglish: 'Strawberry mojito.' },
    art: { kind: 'mojito', flavour: 'strawberry' }, variants: single('v3', 60) },
];

/** Dish ids the owner confirms as best sellers. Empty = no "Most ordered" section is shown. */
export const POPULAR: string[] = [];
const rank = (id: string) => { const i = POPULAR.indexOf(id); return i < 0 ? Infinity : i; };
export const isPopular = (id: string) => POPULAR.includes(id);
export const dishes: Dish[] = [...MENU].sort((a, b) => (rank(a.id) === rank(b.id) ? 0 : rank(a.id) - rank(b.id)));
export const popularDishes = () => POPULAR.map((id) => dishes.find((d) => d.id === id)!).filter((d) => d && !d.comingSoon);
/** Everything with a published price, in board order. */
export const pricedDishes = () => dishes.filter((d) => !d.askPrice && !d.comingSoon);

/** The see-through cans on the home shelf. */
export const canDishes = () => pricedDishes().filter((d) => d.art.kind === 'can');
/** Combos need the guest to name their flavours, so checkout asks for them. */
export const needsFlavours = (variantId: string) => variantId === 'k1-r' || variantId === 'k2-r';

export const dishById = (id: string) => dishes.find((d) => d.id === id);
export const dishBySlug = (slug: string) => dishes.find((d) => d.slug === slug);
export const findVariant = (variantId: string) => {
  for (const d of dishes) { const vv = d.variants.find((x) => x.id === variantId); if (vv) return { dish: d, variant: vv }; }
  return undefined;
};
export const tx = (l: L10n, lang: Lang) => l[lang] || l.en;
