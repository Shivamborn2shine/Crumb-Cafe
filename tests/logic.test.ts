import { describe, expect, it } from 'vitest';
import { composeReview, hasSubstance, type ReviewInput } from '../src/lib/composeReview';
import { matchCravings } from '../src/lib/craving';
import { dishes, pricedDishes } from '../src/data/menu';
import { orderMessage, waLink } from '../src/lib/whatsapp';

const base: ReviewInput = { dishIds: [], mood: null, good: [], bad: [], highlights: [], note: '', lang: 'en', length: 'short' };

describe('review composer', () => {
  it('refuses to draft from nothing', () => { expect(hasSubstance(base)).toBe(false); });
  it('dish selection alone is not an experience', () => { expect(hasSubstance({ ...base, dishIds: ['c1'] })).toBe(false); });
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
    const i = { ...base, mood: 'loved' as const, good: ['taste', 'fresh', 'service', 'value'], dishIds: ['c1', 'd2'], highlights: ['h-layers'] };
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
  it('never returns unpriced or over-budget items', () => {
    const r = matchCravings(dishes, { tags: [], diet: null, budgetPaise: 6000 });
    expect(r.map((m) => m.dish.id).sort()).toEqual(['d1', 'd2']);
    expect(matchCravings(dishes, { tags: [], diet: null, budgetPaise: null }).every((m) => !m.dish.askPrice)).toBe(true);
  });
  it('ranks by tag matches deterministically', () => {
    const a = matchCravings(dishes, { tags: ['chocolatey', 'crunchy'], diet: null, budgetPaise: null });
    expect(a[0].dish.id).toBe('c1');
    expect(a[0].matched.length).toBe(2);
    expect(matchCravings(dishes, { tags: ['chocolatey', 'crunchy'], diet: null, budgetPaise: null })).toEqual(a);
  });
});

describe('menu data', () => {
  it('has unique ids and slugs, and a price on everything that can be ordered', () => {
    expect(new Set(dishes.map((d) => d.id)).size).toBe(dishes.length);
    expect(new Set(dishes.map((d) => d.slug)).size).toBe(dishes.length);
    for (const d of dishes) for (const v of d.variants) expect(d.askPrice ? !v.available : v.available && v.pricePaise > 0).toBe(true);
  });
  it('matches the menu board', () => {
    const board = Object.fromEntries(pricedDishes().map((d) => [d.name.en, d.variants[0].pricePaise / 100]));
    expect(board).toEqual({ 'Chocolate Overloaded': 99, 'Strawberry Cream': 79, 'Blueberry Bliss': 79, 'KitKat Crunch': 79, 'Lotus Biscoff': 99, 'Chocolate Dessert Cup': 60, 'Red Velvet Dessert Cup': 60 });
  });
  it('claims nothing about veg / non-veg until the owner confirms', () => {
    expect(dishes.every((d) => d.diet === 'unknown')).toBe(true);
  });
});

describe('whatsapp ordering', () => {
  it('types the whole order into a message to the cafe', () => {
    const text = orderMessage({ lines: [{ name: 'Lotus Biscoff', qty: 2, amountPaise: 19800 }, { name: 'Red Velvet Dessert Cup', qty: 1, amountPaise: 6000 }], totalPaise: 25800, name: ' Asha ', dineIn: true, table: 'T-02', note: 'Extra spoon' });
    expect(text).toBe('Hi Coco Crumb! I’d like to order:\n\n• 2 × Lotus Biscoff (₹198)\n• 1 × Red Velvet Dessert Cup (₹60)\n\nTotal: ₹258\nEating at the cafe, table T-02\nName: Asha\nNote: Extra spoon');
    expect(waLink(text)).toBe(`https://wa.me/917302205254?text=${encodeURIComponent(text)}`);
  });
  it('leaves out an empty note', () => {
    expect(orderMessage({ lines: [], totalPaise: 0, name: 'A', dineIn: false }).endsWith('Name: A')).toBe(true);
  });
});

import { fingerprint } from '../src/lib/reviewMemory';
import { uniqueLocal } from '../src/lib/reviewApi';
describe('review variety & never-repeat', () => {
  const same: ReviewInput = { ...base, mood: 'loved', dishIds: ['c5', 'c3'], good: ['taste', 'service'], highlights: ['h-cream'] };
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
      expect(pos).toContain('Coco Crumb Cafe');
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
    expect(fingerprint('Loved the cans at Coco Crumb Cafe!')).toBe(fingerprint('loved the  cans at coco crumb cafe.'));
  });
});
