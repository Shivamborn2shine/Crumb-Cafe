import { business, tableLabel } from '../data/business';
import { formatINR } from './money';

/** A wa.me link to the cafe with the message already typed. The guest still presses send. */
export const waLink = (text: string, number = business.whatsapp) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
export const askPriceLink = (dishName: string) => waLink(`Hi Coco Crumb! What ${dishName} do you have today, and what are the prices?`);

export interface WaOrder {
  lines: { name: string; qty: number; amountPaise: number }[];
  totalPaise: number; name: string; dineIn: boolean; table?: string; note?: string;
}
export function orderMessage(o: WaOrder): string {
  return [
    'Hi Coco Crumb! I’d like to order:', '',
    ...o.lines.map((l) => `• ${l.qty} × ${l.name} (${formatINR(l.amountPaise)})`), '',
    `Total: ${formatINR(o.totalPaise)}`,
    o.dineIn ? `Eating at the cafe${o.table ? `, ${tableLabel(o.table)}` : ''}` : 'Takeaway',
    `Name: ${o.name.trim()}`,
    o.note?.trim() ? `Note: ${o.note.trim()}` : '',
  ].filter((l, i, a) => l !== '' || (a[i - 1] !== '' && i < a.length - 1)).join('\n');
}
