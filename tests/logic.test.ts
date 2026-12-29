import { describe, expect, it } from 'vitest';
import { composeReview, hasSubstance, type ReviewInput } from '../src/lib/composeReview';
import { matchCravings } from '../src/lib/craving';
import { canDishes, dishes } from '../src/data/menu';
import { TABLES } from '../src/data/business';
import { buildOrderUpdatesUrl } from '../src/lib/orderTypes';
import { statusMessage } from '../api/notify';

const base: ReviewInput = { dishIds: [], mood: null, good: [], bad: [], highlights: [], note: '', lang: 'en', length: 'short' };

describe('review composer', () => {
  it('refuses to draft from nothing', () => { expect(hasSubstance(base)).toBe(false); });
  it('dish selection alone is not an experience', () => { expect(hasSubstance({ ...base, dishIds: ['b1'] })).toBe(false); });
  it('keeps negatives in a negative review', () => {
    const r = composeReview({ ...base, mood: 'meh', bad: ['slow', 'temp'] }, 1);
    expect(r).toMatch(/wait|longer/); expect(r).toMatch(/temperature/);
    expect(r).not.toMatch(/amazing|loved|recommend|come back/i);
  });
  it('never adds intent to return unless chosen', () => {
    for (let s = 0; s < 30; s++) expect(composeReview({ ...base, mood: 'loved', good: ['taste', 'service'] }, s)).not.toMatch(/come back|recommend|be back/i);
    expect(composeReview({ ...base, mood: 'loved', good: ['comeback'] }, 3)).toMatch(/come back|be back/i);
  });
  it('regenerate yields variety', () => {
    const i = { ...base, mood: 'loved' as const, good: ['taste', 'fresh', 'service', 'value'], dishIds: ['b1', 'm1'], highlights: ['h-patty'] };
    expect(new Set(Array.from({ length: 8 }, (_, s) => composeReview(i, s))).size).toBeGreaterThan(3);
  });
  it('writes hinglish and hindi', () => {
    expect(composeReview({ ...base, mood: 'good', good: ['taste'], lang: 'hinglish' }, 2)).toMatch(/tha|thi|hua|raha/);
    expect(composeReview({ ...base, mood: 'good', good: ['taste'], lang: 'hi' }, 2)).toMatch(/[ऀ-ॿ]/);
  });
  it('includes the guest note verbatim', () => {
    expect(composeReview({ ...base, note: 'came with my college friends' }, 1)).toContain('Came with my college friends.');
  });
});

describe('craving engine', () => {
  it('never returns sold-out or over-budget variants', () => {
    const r = matchCravings(dishes, { tags: [], diet: null, budgetPaise: 5000 });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((m) => m.variant.available && m.variant.pricePaise <= 5000)).toBe(true);
  });
  it('ranks by tag matches deterministically', () => {
    const a = matchCravings(dishes, { tags: ['chocolatey', 'crunchy'], diet: null, budgetPaise: null });
    expect(a[0].matched.length).toBe(2);
    expect(matchCravings(dishes, { tags: ['chocolatey', 'crunchy'], diet: null, budgetPaise: null })).toEqual(a);
  });
  it('falls back to all eligible dishes when no tag matches (e.g. drinks)', () => {
    const drinks = dishes.filter((d) => d.tags.includes('drink') && d.variants.some((v) => v.available));
    expect(matchCravings(drinks, { tags: ['spicy'], diet: null, budgetPaise: null }).length).toBe(drinks.length);
  });
});

describe('menu data', () => {
  it('has unique ids and slugs, and a price for everything that can be ordered', () => {
    expect(new Set(dishes.map((d) => d.id)).size).toBe(dishes.length);
    expect(new Set(dishes.map((d) => d.slug)).size).toBe(dishes.length);
    for (const d of dishes) for (const v of d.variants) expect(d.askPrice ? !v.available && v.pricePaise === 0 : Number.isInteger(v.pricePaise) && v.pricePaise > 0).toBe(true);
  });
  it('matches every price on the two printed cards', () => {
    const card: Record<string, number> = {
      Fries: 70, 'Peri Peri Fries': 80, 'Loaded Fries Bowl': 130, 'Cheesy Fries': 100, 'Veg Burger': 50, 'Loaded Burger': 80, 'Non-Veg Burger': 70, 'Cheese Burger': 65, 'Burger Pocket': 45,
      'White Sauce Pasta': 160, 'Red Sauce Pasta': 140, 'Veg Maggi': 60, 'Plain Maggi': 40, 'Cheese Maggi': 70, 'Steamed Momo': 80, 'Fried Momo': 100, 'Non-Veg Momo': 100, 'Non-Veg Fried Momo': 110,
      'Kurkure Momo': 130, 'Gravy Momo': 100, 'Cheese Momo': 140, 'Masala Tea': 25, 'Regular Tea': 20, 'Hot Coffee': 40, 'Cold Coffee': 70, 'Chocolate Cold Coffee': 80, 'Paste Coffee': 60,
      'Veg Sandwich': 60, 'Cheese Sandwich': 80, 'Jumbo Sandwich': 120, Blueberry: 60, 'Ginger & Lemon Mojito': 70, 'Strawberry Mojito': 60, 'Chocolate Overloaded': 99, 'Strawberry Crumb': 79,
      'Blueberry Bliss': 79, 'KitKat Crunch': 79, 'Biscoff Bliss': 99, 'Oreo Crunch': 79, 'Coco Cold Coffee': 69, 'Coco Duo': 149, 'Try 3 Flavours': 219,
    };
    expect(Object.fromEntries(dishes.filter((d) => !d.askPrice).map((d) => [d.name.en, d.variants[0].pricePaise / 100]))).toEqual(card);
    expect(dishes.filter((d) => d.askPrice).map((d) => d.name.en)).toEqual(['Red Velvet Mousse', 'Chocolate Mousse']);
  });
  it('never marks a non-veg item as veg', () => {
    expect(dishes.filter((d) => /non-veg/i.test(d.name.en)).map((d) => d.diet)).toEqual(['nonveg', 'nonveg', 'nonveg']);
    expect(dishes.filter((d) => d.diet === 'nonveg').length).toBe(3);
  });
  it('has seven tables with separate, hard-to-guess codes', () => {
    expect(TABLES).toEqual(['T-01', 'T-02', 'T-03', 'T-04', 'T-05', 'T-06', 'T-07']);
    expect(Object.keys(business.tables).every((k) => /^tbl-[0-9a-f]{12}$/.test(k))).toBe(true);
  });
  it('writes the WhatsApp message that MagnetMation replies to', () => {
    const u = new URL(buildOrderUpdatesUrl('CC-007', 'dine_in', 'T-03'));
    expect(u.pathname).toBe('/916399039969');
    expect(u.searchParams.get('text')).toBe('Hi Coco Crumb! My order is CC-007 (Table 3). Please send me updates here.');
  });
  it('sends honest status messages and offers no reward for a review', () => {
    const o = { token_no: 7, order_type: 'dine_in', table_no: 'T-03', total_paise: 14900, payment_status: 'unpaid', status: 'ready', cancel_reason: '' };
    expect(statusMessage(o)).toBe('Your Coco Crumb order CC-007 (Table 3) is ready! Please pay ₹149 at the counter.');
    expect(statusMessage({ ...o, payment_status: 'paid' })).not.toMatch(/pay/);
    expect(statusMessage({ ...o, status: 'completed' })).toContain(business.googleReviewUrl);
    expect(statusMessage({ ...o, status: 'completed' })).not.toMatch(/off|discount|free|₹/i);
    expect(statusMessage({ ...o, status: 'received' })).toBeNull();
  });
});

import { androidIntent, iosAppUrl } from '../src/lib/googleReview';
import { business } from '../src/data/business';
describe('google review handoff', () => {
  it('builds an Android intent for the Maps app with a web review fallback', () => {
    const u = androidIntent();
    expect(u.startsWith('intent://www.google.com/maps/place/Coco+Crumb/')).toBe(true);
    expect(u).toContain('package=com.google.android.apps.maps');
    expect(u).toContain(`S.browser_fallback_url=${encodeURIComponent(business.googleReviewUrl)}`);
    expect(u.endsWith(';end')).toBe(true);
  });
  it('builds the iOS Google Maps app link for the same place', () => {
    expect(iosAppUrl()).toBe(business.mapsPlaceUrl.replace('https://', 'comgooglemapsurl://'));
    expect(business.mapsPlaceUrl).toContain('0x60b7e1a719967273'); // hex of CID 6969287056184210035
    expect(BigInt('0x60b7e1a719967273').toString()).toBe(business.cid);
  });
});

import { categories, popularDishes } from '../src/data/menu';
describe('popular ordering', () => {
  it('leads with the dessert cans, claims no best sellers, and only shelves cans you can order', () => {
    expect(dishes[0].slug).toBe('chocolate-overloaded');
    expect(popularDishes()).toEqual([]);
    expect(canDishes().map((d) => d.slug)).toEqual(['chocolate-overloaded', 'strawberry-crumb', 'blueberry-bliss', 'kitkat-crunch', 'biscoff-bliss', 'oreo-crunch']);
    expect(categories.every((c) => dishes.some((d) => d.category === c.id))).toBe(true);
  });
});

import { fingerprint } from '../src/lib/reviewMemory';
import { uniqueLocal } from '../src/lib/reviewApi';
describe('review variety & never-repeat', () => {
  const same: ReviewInput = { ...base, mood: 'loved', dishIds: ['m5', 's1'], good: ['taste', 'service'], highlights: ['h-wrap'] };
  it('gives many different wordings for the very same picks, in every language', () => {
    for (const lang of ['en', 'hinglish', 'hi'] as const) {
      for (const length of ['short', 'detailed'] as const) {
        const texts = Array.from({ length: 300 }, (_, s) => composeReview({ ...same, lang, length }, s));
        expect(new Set(texts.map(fingerprint)).size).toBeGreaterThan(lang === 'hi' ? 100 : 150);
      }
    }
  });
  it('stays honest across hundreds of variations', () => {
    for (let s = 0; s < 300; s++) {
      const pos = composeReview({ ...same, length: s % 2 ? 'short' : 'detailed' }, s);
      expect(pos).toContain('Coco Crumb');
      expect(pos).not.toMatch(/come back|be back|recommend|₹|best in/i);
      const neg = composeReview({ ...base, mood: 'meh', bad: ['slow', 'pricey'], length: s % 2 ? 'short' : 'detailed' }, s);
      expect(neg).toMatch(/wait|longer/); expect(neg).toMatch(/pricey|lower/);
      expect(neg).not.toMatch(/loved|amazing|fantastic|great experience|Must say/i);
    }
  });
  it('never repeats a wording that was already used', () => {
    const taken = new Set<string>();
    for (let n = 0; n < 200; n++) {
      const { text } = uniqueLocal(same, 7, (t) => taken.has(fingerprint(t)));
      expect(taken.has(fingerprint(text))).toBe(false);
      taken.add(fingerprint(text));
    }
    expect(taken.size).toBe(200);
  });
  it('fingerprints ignore case, spacing and punctuation', () => {
    expect(fingerprint('Loved the momos at Coco Crumb!')).toBe(fingerprint('loved the  momos at coco crumb.'));
  });
});
