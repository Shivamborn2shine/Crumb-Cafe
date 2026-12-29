/**
 * Merchant configuration for Coco Crumb Cafe. Every empty string = "not confirmed yet" and the UI
 * hides that action. Fill these ONLY with owner-confirmed values.
 * Phone numbers and Instagram handle are read from the shop's own menu board (Dec 2026).
 */
/** Google listing (Dec 2026): shown on Google as not verified, so the owner should claim it. */
const PLACE_ID = 'ChIJzYqUHwDXCDkRc3KWGafht2A';

export const business = {
  name: 'Coco Crumb Cafe',
  shortName: 'Coco Crumb',
  /** Used in WhatsApp links. Override with SITE_URL if the address changes. */
  siteUrl: 'https://cococrumbcafe.vercel.app',
  subtitle: 'Canned desserts',
  tagline: { en: 'Small bites. Big happiness.', hi: 'छोटे बाइट्स। बड़ी ख़ुशी।', hinglish: 'Small bites. Big happiness.' },
  logo: { src: '/brand/logo.webp', large: '/brand/logo.webp' },
  placeId: PLACE_ID,
  cid: '6969287056184210035',
  mapsPlaceUrl: 'https://www.google.com/maps/place/Coco+Crumb/@30.3586077,78.0948669,17z/data=!4m6!3m5!1s0x3908d7001f948acd:0x60b7e1a719967273!8m2!3d30.3586077!4d78.0948669',
  googleReviewUrl: `https://search.google.com/local/writereview?placeid=${PLACE_ID}`,
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=Coco%20Crumb%20Dehradun&query_place_id=${PLACE_ID}`,
  address: 'Siddhartha Rd, Govind Vihar, Danda Khudanewala, Dehradun, Uttarakhand 248013',
  addressShort: 'Siddhartha Rd, Dehradun',
  phone: '+917302205254',
  phoneAlt: '+918923116350',
  /** MagnetMation's number: order messages and order updates. */
  orderWhatsapp: '916399039969',
  /** The cafe's own WhatsApp numbers, for questions. Digits only, with country code. */
  whatsapp: '917302205254',
  whatsappAlt: '918923116350',
  instagram: 'https://www.instagram.com/coc_ocrumb/',
  instagramHandle: '@coc_ocrumb',
  hours: '',
  /** true while menu/prices are synthetic samples. Shows a DEMO ribbon everywhere prices appear. */
  demoMenu: false,
  /** Printed table QR codes: /q/<token>. Changing a token means reprinting that table's QR. */
  tables: {
    'tbl-6da28658ac98': 'T-01',
    'tbl-c0a9546d4467': 'T-02',
    'tbl-dd88da0bcd85': 'T-03',
    'tbl-2bcbee7d28b5': 'T-04',
    'tbl-b725c0b18c8a': 'T-05',
    'tbl-74b85706a8dd': 'T-06',
    'tbl-f9d0ca00c14a': 'T-07',
  } as Record<string, string>,
};
export const hasGoogleListing = Boolean(business.googleReviewUrl);
export const prettyPhone = (p: string) => p.replace(/^\+?91(\d{5})(\d{5})$/, '$1 $2');

export const TABLES = Object.values(business.tables);
export const tableLabel = (t: string) => (/^T-\d+$/.test(t) ? `Table ${Number(t.slice(2))}` : t);
