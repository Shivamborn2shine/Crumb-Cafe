/**
 * Merchant configuration for Coco Crumb Cafe. Every empty string = "not confirmed yet" and the UI
 * hides that action. Fill these ONLY with owner-confirmed values.
 * Phone numbers and Instagram handle are read from the shop's own menu board (Dec 2026).
 */
export const business = {
  name: 'Coco Crumb Cafe',
  shortName: 'Coco Crumb',
  subtitle: 'Canned desserts',
  tagline: { en: 'Small bites. Big happiness.', hi: 'छोटे बाइट्स। बड़ी ख़ुशी।', hinglish: 'Small bites. Big happiness.' },
  logo: { src: '/brand/logo.webp', large: '/brand/logo.webp' },
  /** Google listing: paste the Place ID, the full maps URL and the write-review URL once the listing exists. */
  placeId: '',
  mapsPlaceUrl: '',
  googleReviewUrl: '',
  mapsUrl: '',
  address: '',
  addressShort: '',
  phone: '+917302205254',
  phoneAlt: '+918923116350',
  /** Orders go here on WhatsApp ("Direct order only" on the menu board). Digits only, with country code. */
  whatsapp: '917302205254',
  whatsappAlt: '918923116350',
  instagram: 'https://www.instagram.com/coc_ocrumb/',
  instagramHandle: '@coc_ocrumb',
  hours: '',
  /** true while menu/prices are synthetic samples. Shows a DEMO ribbon everywhere prices appear. */
  demoMenu: false,
  /** Demo-only table QR tokens. Production resolves opaque tokens server-side. */
  demoTables: { 'tbl-4c0c0a': 'T-01', 'tbl-9b1e55': 'T-02', 'tbl-e27d13': 'T-03', 'tbl-60fa8c': 'T-04' } as Record<string, string>,
};
export const hasGoogleListing = Boolean(business.googleReviewUrl);
export const prettyPhone = (p: string) => p.replace(/^\+?91(\d{5})(\d{5})$/, '$1 $2');
