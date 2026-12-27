import type { Lang } from './menu';

/** Each chip is a first-person STATEMENT the customer chooses. The composer only
 *  ever turns chosen statements into sentences — it never adds new claims. */
export interface Chip { id: string; emoji: string; label: Record<Lang, string>; say: Record<Lang, string[]> }

export const MOODS = ['loved', 'good', 'mixed', 'meh'] as const;
export type Mood = (typeof MOODS)[number];
export const MOOD_EMOJI: Record<Mood, string> = { loved: '😍', good: '🙂', mixed: '😐', meh: '😕' };

export const GOOD: Chip[] = [
  { id: 'taste', emoji: '😋', label: { en: 'Amazing taste', hi: 'लाजवाब स्वाद', hinglish: 'Mast taste' },
    say: { en: ['the food tasted amazing', 'everything was full of flavour', 'the taste was spot on'], hi: ['खाने का स्वाद लाजवाब था', 'हर चीज़ स्वाद से भरपूर थी'], hinglish: ['taste ekdum mast tha', 'khaana bahut tasty tha', 'flavour ekdum on point tha'] } },
  { id: 'fresh', emoji: '🌿', label: { en: 'Fresh', hi: 'ताज़ा', hinglish: 'Fresh' },
    say: { en: ['everything was fresh', 'you can tell the food is made fresh'], hi: ['सब कुछ ताज़ा था', 'खाना एकदम ताज़ा बना हुआ था'], hinglish: ['sab kuch fresh tha', 'khaana ekdum fresh bana hua tha'] } },
  { id: 'quality', emoji: '⭐', label: { en: 'Top quality', hi: 'बढ़िया क्वालिटी', hinglish: 'Top quality' },
    say: { en: ['the quality was top-notch', 'the ingredients felt really good quality'], hi: ['क्वालिटी बहुत बढ़िया थी', 'इंग्रेडिएंट्स की क्वालिटी अच्छी लगी'], hinglish: ['quality top-notch thi', 'ingredients ki quality kaafi achhi lagi'] } },
  { id: 'portion', emoji: '🍽️', label: { en: 'Generous portions', hi: 'भरपूर मात्रा', hinglish: 'Badi portion' },
    say: { en: ['the portions were generous', 'portion sizes were really filling'], hi: ['मात्रा भरपूर थी', 'पोर्शन से पेट भर गया'], hinglish: ['portion kaafi badi thi', 'portion se pet bhar gaya'] } },
  { id: 'presentation', emoji: '📸', label: { en: 'Great presentation', hi: 'सुंदर प्रेज़ेंटेशन', hinglish: 'Badhiya presentation' },
    say: { en: ['the presentation was lovely', 'the food looked as good as it tasted'], hi: ['खाने की प्रेज़ेंटेशन बहुत सुंदर थी'], hinglish: ['presentation kaafi achhi thi', 'khaana dikhne mein bhi utna hi achha tha'] } },
  { id: 'service', emoji: '🤝', label: { en: 'Friendly staff', hi: 'अच्छा स्टाफ़', hinglish: 'Friendly staff' },
    say: { en: ['the staff were friendly and helpful', 'service was warm and polite'], hi: ['स्टाफ़ बहुत मिलनसार और मददगार था', 'सर्विस विनम्र और अच्छी थी'], hinglish: ['staff bahut friendly aur helpful tha', 'service kaafi polite thi'] } },
  { id: 'quick', emoji: '⚡', label: { en: 'Quick service', hi: 'जल्दी सर्विस', hinglish: 'Fast service' },
    say: { en: ['the food came out quickly', 'service was quick'], hi: ['खाना जल्दी आ गया', 'सर्विस तेज़ थी'], hinglish: ['khaana jaldi aa gaya', 'service fast thi'] } },
  { id: 'value', emoji: '💰', label: { en: 'Value for money', hi: 'पैसा वसूल', hinglish: 'Paisa vasool' },
    say: { en: ['it was great value for money', 'prices felt very fair for what you get'], hi: ['पैसा वसूल था', 'कीमत के हिसाब से बढ़िया'], hinglish: ['ekdum paisa vasool tha', 'price ke hisaab se kaafi worth it tha'] } },
  { id: 'clean', emoji: '✨', label: { en: 'Clean place', hi: 'साफ़-सुथरी जगह', hinglish: 'Saaf jagah' },
    say: { en: ['the place was clean', 'hygiene looked well taken care of'], hi: ['जगह साफ़-सुथरी थी'], hinglish: ['jagah saaf-suthri thi', 'hygiene ka dhyaan rakha gaya tha'] } },
  { id: 'vibe', emoji: '🎶', label: { en: 'Great vibe', hi: 'अच्छा माहौल', hinglish: 'Achhi vibe' },
    say: { en: ['the vibe was relaxed and fun', 'it’s a nice place to hang out'], hi: ['माहौल बहुत अच्छा था', 'दोस्तों के साथ बैठने की अच्छी जगह है'], hinglish: ['vibe kaafi chill thi', 'hangout ke liye achhi jagah hai'] } },
];

export const CLOSERS: Chip[] = [
  { id: 'comeback', emoji: '🔁', label: { en: 'I’d come back', hi: 'फिर आऊँगा/आऊँगी', hinglish: 'Phir aaunga/aaungi' },
    say: { en: ['I’d definitely come back', 'Will be back for more'], hi: ['मैं ज़रूर दोबारा आना चाहूँगा/चाहूँगी'], hinglish: ['Pakka dobara aayenge', 'Phir se zaroor aana hai'] } },
  { id: 'recommend', emoji: '👍', label: { en: 'I’d recommend it', hi: 'सबको सुझाऊँगा/सुझाऊँगी', hinglish: 'Recommend karunga' },
    say: { en: ['I’d recommend it to anyone nearby', 'Recommended if you’re around'], hi: ['आस-पास हों तो ज़रूर जाएँ'], hinglish: ['Aas-paas ho toh zaroor try karo', 'Highly recommended'] } },
];

export const BAD: Chip[] = [
  { id: 'slow', emoji: '⏳', label: { en: 'Long wait', hi: 'लंबा इंतज़ार', hinglish: 'Wait lamba tha' },
    say: { en: ['the wait was a bit long', 'the food took longer than expected'], hi: ['इंतज़ार थोड़ा लंबा था'], hinglish: ['wait thoda lamba tha', 'khaana aane mein time laga'] } },
  { id: 'temp', emoji: '🌡️', label: { en: 'Wrong temperature', hi: 'तापमान ठीक नहीं', hinglish: 'Temperature theek nahi' },
    say: { en: ['my order could have been served at a better temperature', 'the temperature wasn’t quite right'], hi: ['ऑर्डर का तापमान बेहतर हो सकता था'], hinglish: ['order ka temperature better ho sakta tha'] } },
  { id: 'toosweet', emoji: '🍬', label: { en: 'Too sweet', hi: 'ज़्यादा मीठा', hinglish: 'Zyada meetha' },
    say: { en: ['it was a bit too sweet for me', 'I’d have liked it less sweet'], hi: ['मेरे लिए थोड़ा ज़्यादा मीठा था'], hinglish: ['mere liye thoda zyada meetha tha'] } },
  { id: 'pricey', emoji: '💸', label: { en: 'A bit pricey', hi: 'थोड़ा महँगा', hinglish: 'Thoda mehenga' },
    say: { en: ['it felt a bit pricey', 'prices could be a little lower'], hi: ['थोड़ा महँगा लगा'], hinglish: ['thoda mehenga laga'] } },
  { id: 'small', emoji: '🤏', label: { en: 'Small portions', hi: 'कम मात्रा', hinglish: 'Portion chhoti' },
    say: { en: ['the portions could be bigger', 'portion size felt small'], hi: ['मात्रा थोड़ी कम लगी'], hinglish: ['portion thodi chhoti lagi'] } },
  { id: 'seating', emoji: '🪑', label: { en: 'Seating / crowd', hi: 'बैठने की जगह', hinglish: 'Seating kam' },
    say: { en: ['seating was limited when it got busy', 'it got quite crowded'], hi: ['भीड़ में बैठने की जगह कम पड़ी'], hinglish: ['rush mein seating kam pad gayi'] } },
  { id: 'attention', emoji: '🙋', label: { en: 'Service attention', hi: 'सर्विस पर ध्यान', hinglish: 'Service slow' },
    say: { en: ['the staff seemed too busy to check in', 'service could be more attentive'], hi: ['सर्विस थोड़ी और ध्यान देने वाली हो सकती थी'], hinglish: ['staff thoda busy laga, service aur attentive ho sakti thi'] } },
];

/** Positive dish-specific statements, shown only for categories the guest tried. */
export const HIGHLIGHTS: Record<string, Chip[]> = {
  cans: [
    { id: 'h-layers', emoji: '🍰', label: { en: 'Layers in every bite', hi: 'हर बाइट में परतें', hinglish: 'Har bite mein layers' }, say: { en: ['every spoonful had all the layers in it'], hi: ['हर चम्मच में सारी परतें मिलीं'], hinglish: ['har spoon mein saari layers mili'] } },
    { id: 'h-topping', emoji: '🍫', label: { en: 'Loaded topping', hi: 'भरपूर टॉपिंग', hinglish: 'Topping loaded' }, say: { en: ['the topping on the can was generous'], hi: ['कैन की टॉपिंग भरपूर थी'], hinglish: ['can ki topping full loaded thi'] } },
    { id: 'h-cream', emoji: '🍦', label: { en: 'Smooth cream', hi: 'मुलायम क्रीम', hinglish: 'Smooth cream' }, say: { en: ['the cream was smooth and light'], hi: ['क्रीम मुलायम और हल्की थी'], hinglish: ['cream smooth aur light thi'] } },
    { id: 'h-sweet', emoji: '👌', label: { en: 'Not too sweet', hi: 'ज़्यादा मीठा नहीं', hinglish: 'Zyada meetha nahi' }, say: { en: ['it wasn’t too sweet'], hi: ['ज़्यादा मीठा नहीं था'], hinglish: ['zyada meetha nahi tha'] } },
  ],
  cups: [
    { id: 'h-cupsize', emoji: '🥄', label: { en: 'Just the right size', hi: 'बिल्कुल सही साइज़', hinglish: 'Perfect size' }, say: { en: ['the dessert cup was just the right size'], hi: ['डेज़र्ट कप का साइज़ बिल्कुल सही था'], hinglish: ['dessert cup ka size ekdum perfect tha'] } },
    { id: 'h-moist', emoji: '🍰', label: { en: 'Soft and moist', hi: 'नरम और मॉइस्ट', hinglish: 'Soft aur moist' }, say: { en: ['the cake layer was soft and moist'], hi: ['केक की परत नरम थी'], hinglish: ['cake layer soft aur moist thi'] } },
  ],
  bites: [
    { id: 'h-bites', emoji: '🍔', label: { en: 'Tasty savouries', hi: 'स्वादिष्ट नमकीन', hinglish: 'Tasty savouries' }, say: { en: ['the savoury food was tasty too'], hi: ['नमकीन चीज़ें भी स्वादिष्ट थीं'], hinglish: ['savoury items bhi tasty the'] } },
    { id: 'h-hotbites', emoji: '♨️', label: { en: 'Served hot', hi: 'गरमागरम', hinglish: 'Garma-garam' }, say: { en: ['the food came out hot'], hi: ['खाना गरमागरम आया'], hinglish: ['khaana garma-garam aaya'] } },
  ],
  sips: [
    { id: 'h-coffee', emoji: '🧋', label: { en: 'Creamy cold coffee', hi: 'क्रीमी कोल्ड कॉफ़ी', hinglish: 'Creamy cold coffee' }, say: { en: ['the cold coffee was creamy'], hi: ['कोल्ड कॉफ़ी क्रीमी थी'], hinglish: ['cold coffee creamy thi'] } },
  ],
};
export const ALL_CHIPS: Chip[] = [...GOOD, ...CLOSERS, ...BAD, ...Object.values(HIGHLIGHTS).flat()];
export const chipById = (id: string) => ALL_CHIPS.find((c) => c.id === id);
