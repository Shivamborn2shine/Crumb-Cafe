import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { claimUrl, previewBill, visitStage, withinDates, type Bill, type DiningSession, type EngagementSettings } from '../src/lib/engage';
import { fillMessage, toMobile, verifySignature } from '../server/shared';
import { cleanItems } from '../api/session';

const c = { max_discount_pct: 30, tax_pct: 0, promo_enabled: false, promo_paise: 1000, promo_min_paise: 0, promo_label: 'Offer', rewards_from: null, rewards_until: null } as EngagementSettings;
const bill = (sub: number, lines: Partial<Bill['lines'][0]>[] = []): Bill => ({ subtotal_paise: sub, discount_paise: 0, charge_paise: 0, tax_paise: 0, tax_label: 'GST', tax_pct: 0, total_paise: sub,
  lines: lines.map((l) => ({ id: 'x', kind: 'welcome', label: 'Welcome reward', reason: '', amount_paise: 2000, applied_paise: 0, needs_paise: 0, ...l })) });

describe('tray estimate matches the server rules', () => {
  it('shows what is still needed, then applies the reward', () => {
    const b = bill(0, [{ needs_paise: 14900 }]);
    expect(previewBill(9900, b, c)).toMatchObject({ total: 9900, next: { needs: 5000 } });
    expect(previewBill(19800, b, c)).toMatchObject({ total: 17800, discount: 2000, next: null });
  });
  it('counts food already on the bill, the cap and tax', () => {
    expect(previewBill(9900, bill(9900, [{ needs_paise: 5000 }]), c).total).toBe(17800);
    expect(previewBill(19800, bill(0, [{ amount_paise: 9000 }]), { ...c, tax_pct: 5 })).toMatchObject({ discount: 5940, tax: 693, total: 14553 });
  });
  it('extra charges add up', () => expect(previewBill(0, bill(10000, [{ kind: 'merchant', amount_paise: -500, applied_paise: -500 }]), c).total).toBe(10500));
});

describe('visit', () => {
  const s = (o: object[], status = 'open') => ({ status, orders: o }) as unknown as DiningSession;
  it('describes the whole table, not one order', () => {
    expect(visitStage(s([{ status: 'ready', served_at: 'x' }, { status: 'preparing' }]))).toBe('cooking');
    expect(visitStage(s([{ status: 'ready', served_at: 'x' }, { status: 'cancelled' }]))).toBe('served');
    expect(visitStage(s([{ status: 'completed' }], 'closed'))).toBe('closed');
  });
  it('uses India dates for offers', () => {
    const r = { rewards_from: '2026-12-30', rewards_until: '2026-12-30' };
    expect(withinDates(r, new Date('2026-12-29T18:29:00Z'))).toBe(false);
    expect(withinDates(r, new Date('2026-12-29T18:31:00Z'))).toBe(true);
  });
  it('the claim message says what the guest is asking for', () => expect(decodeURIComponent(claimUrl('W123456789'))).toContain('send my order updates here. My code: W123456789'));
});

describe('server helpers', () => {
  it('accepts only fresh, untouched, correctly signed events', () => {
    const sign = (t: number, b: string, k = 's') => `t=${t},v1=${createHmac('sha256', k).update(`${t}.${b}`).digest('hex')}`;
    expect(verifySignature(sign(1000, '{}'), '{}', 's', 1010)).toBe(true);
    expect(verifySignature(sign(1000, '{}'), '{ }', 's', 1010)).toBe(false);
    expect(verifySignature(sign(1000, '{}'), '{}', 's', 2000)).toBe(false);
    expect(verifySignature(sign(1000, '{}', ''), '{}', '', 1010)).toBe(false);
    expect(verifySignature('', '{}', 's', 1010)).toBe(false);
  });
  it('fills messages and copes without a name', () => {
    expect(fillMessage("How's your meal, {name}? {link}", { name: '', link: 'L' })).toBe("How's your meal? L");
    expect(fillMessage('Hi {name} {typo}', { name: 'Asha' })).toBe('Hi Asha {typo}');
  });
  it('reads Indian numbers only', () => { expect(toMobile('+91 95204 09969')).toBe('9520409969'); expect(toMobile('+15551234567')).toBe(''); });
  it('refuses odd trays', () => {
    expect(cleanItems([{ menuItemId: 'a', qty: 2 }, { menuItemId: 'a', qty: 1 }])).toEqual([{ menu_item_id: 'a', qty: 3 }]);
    for (const bad of [[], 'x', [{ menuItemId: 'a', qty: 21 }], [{ menuItemId: 'a', qty: 1.5 }], [{ qty: 1 }], [null]]) expect(cleanItems(bad)).toBeNull();
  });
});
