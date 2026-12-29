# Coco Crumb Cafe

Mobile-first site for Coco Crumb Cafe: canned desserts, cafe bites, WhatsApp ordering and a review helper.
It shares its engine with The Hunger Hub site, but the design, menu, artwork and ordering flow are its own.

**Stack:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router, Vercel functions. Supabase and Groq are optional.

## Run
```bash
npm install
npm run dev            # http://localhost:5173
npm test
npm run build
npm run build:preview  # one self-contained file at preview/index.html, for sharing
```

## What's built
| Area | Notes |
|---|---|
| Home | Night sky with fairy lights and hanging flowers. Tap the see-through can and a spoon digs out its layers. |
| Menu and dish pages | Photo and list views, search in English, Hindi and Hinglish. |
| Find my can | A short quiz that ranks the desserts and says why. |
| Table ordering | Each of the 7 tables has its own QR (`/q/<code>`, listed in `src/data/business.ts`). The order goes to the counter and the guest gets a token such as CC-001. Without Supabase, the tray falls back to a typed WhatsApp order. |
| WhatsApp updates | The guest taps the button and messages first, then the counter's buttons send updates through MagnetMation (`api/notify.ts`). |
| Google review | Every guest is asked the same way once the order is ready. Never offer a reward for a review: Google forbids it. |
| Review helper | Turns what the customer picked into a draft they can edit and copy. |
| Counter (`/counter`) | Order tokens and a kitchen screen. Needs Supabase, see [ORDERING_SETUP.md](ORDERING_SETUP.md). |
| Languages | English, हिन्दी, Hinglish. |

## Where to change things
- **Menu and prices:** `src/data/menu.ts`. Prices are in paise and come from the cafe's board.
- **Phones, Instagram, address, hours, Google links:** `src/data/business.ts`. Empty fields stay hidden on the site. Filling in `googleReviewUrl` turns on the Google buttons.
- **Text:** `src/i18n/strings.ts`, in all three languages.
- **Photos:** `public/shop/`. Dessert pictures are drawings from `src/components/CanArt.tsx`.

## Needed from the owner
- [ ] Prices for Red Velvet Mousse and Chocolate Mousse (blank on the printed card).
- [ ] Which unmarked items are veg, and whether the desserts contain egg.
- [ ] Which desserts count as "regular" in Coco Duo.
- [ ] Opening hours. Claim the Google listing (it shows as not verified).
