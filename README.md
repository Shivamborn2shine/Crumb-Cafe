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
| Tray | Opens WhatsApp with the order already typed. The customer presses send. |
| Review helper | Turns what the customer picked into a draft they can edit and copy. |
| Counter (`/counter`) | Order tokens and a kitchen screen. Needs Supabase, see [ORDERING_SETUP.md](ORDERING_SETUP.md). |
| Languages | English, हिन्दी, Hinglish. |

## Where to change things
- **Menu and prices:** `src/data/menu.ts`. Prices are in paise and come from the cafe's board.
- **Phones, Instagram, address, hours, Google links:** `src/data/business.ts`. Empty fields stay hidden on the site. Filling in `googleReviewUrl` turns on the Google buttons.
- **Text:** `src/i18n/strings.ts`, in all three languages.
- **Photos:** `public/shop/`. Dessert pictures are drawings from `src/components/CanArt.tsx`.

## Needed from the owner
- [ ] Prices for pasta, momos, burgers, sandwiches and cold coffee. Until then they show "Ask price" and can't be added to the tray.
- [ ] Name and price of the can hidden behind the tree on the menu board photo.
- [ ] Address, opening hours and Google listing.
- [ ] Veg, egg and allergen details. The site makes no claim today.
- [ ] The real web address, for printed QR codes.
