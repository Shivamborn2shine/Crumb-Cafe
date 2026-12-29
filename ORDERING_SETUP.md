# Coco Crumb ordering: optional counter setup

**You don't need this to launch.** Without it, the tray opens WhatsApp with the order typed out, addressed to the cafe's number.

Follow these steps only if you want order tokens, live order status and the kitchen screen at `/counter`. Once the Supabase keys are set, the tray switches from WhatsApp to that flow. Supabase and Vercel both have free plans; check their current limits and terms before relying on them for a business.

You can try the counter first with no setup: run `npm run dev`, open `/counter` and choose **Enter Demo Counter**.

---

## 1. Before you start
- Check every price in [menu.ts](src/data/menu.ts). After changing one, run `npm run db:seed-sql`.
- Table quick-picks are `T-01` to `T-08`. Change them if the cafe has a different number.
- The next-visit discount is **off**. Google doesn't allow rewards in exchange for reviews, so don't tie one to a Google review.

---

## 2. Create a Free Supabase Project (~2 min)
1. Go to [supabase.com](https://supabase.com) → **New Project**.
2. Choose **South Asia (Mumbai)** (`ap-south-1`) for fastest latency in India.
3. Wait ~60 seconds for the database to start.

## 3. Run Schema + Menu Seed (~1 min)
1. Open **SQL Editor → New Query** in Supabase.
2. Paste the entire contents of [supabase/schema.sql](supabase/schema.sql) and click **Run**.
   - Creates `menu_items`, `store_settings`, `staff_users`, `orders`, `order_items`, `order_rate_limits` with strict RLS & explicit 2026 `GRANT`s.
   - Creates `place_order(...)` (server-side prices + IST daily token lock `CC-001…` + idempotency + 30s rate limit + max 3 active orders per mobile + 15-min auto-expiry).
   - Creates `get_order_status(...)` (public single-order UUID lookup with masked mobile number).
   - Enables Supabase Realtime on `orders`, `menu_items`, and `store_settings`.
3. Paste the entire contents of [supabase/seed.sql](supabase/seed.sql) and click **Run**.
   - Seeds all 48 dishes / 59 variants from `src/data/menu.ts`.

## 4. Create Counter Staff Login (~1 min)
1. Go to **Authentication → Users → Add user → Create new user**.
2. Enter the counter email & strong password (tick **Auto Confirm User**).
3. Copy the new user's **UUID** and run in **SQL Editor**:
   ```sql
   insert into public.staff_users (user_id, display_name, role)
   values ('<PASTE_USER_UUID_HERE>', 'Coco Crumb Counter', 'admin');
   ```
   *(Optional: disable public sign-ups under Authentication → Sign In / Providers → Email.)*

## 5. Add Environment Variables to Vercel (~1 min)
In **Supabase → Project Settings → API**, copy your Project URL, **Publishable key** (or legacy `anon` key), and **Secret key** (or legacy `service_role` key).

In **Vercel → Project → Settings → Environment Variables**, add:
| Variable | Where used | Notes |
|---|---|---|
| `VITE_SUPABASE_URL` | Browser bundle | Supabase Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser bundle | Safe public key (`anon` also supported) |
| `SUPABASE_URL` | `/api/orders` serverless | Same Supabase Project URL |
| `SUPABASE_SECRET_KEY` | `/api/orders` serverless | **SECRET — never prefix with `VITE_`** |
| `ORDER_RATE_LIMIT_SALT` | `/api/orders` serverless | Optional random string for IP hashing |
| `GROQ_API_KEY` | `/api/review` serverless | Already used for AI review drafting |

Redeploy on Vercel.

---

## 6. End-to-End Test Checklist
1. Open `/menu`, add 2 items, go to `/tray`.
2. Fill Name + 10-digit mobile, pick Dine-in `T-03`, tap **Place Order**.
3. Confirm redirect to `/order/<uuid>` with token `CC-001`, status **Received**, and 15-min countdown.
4. Open `/counter` on another device/tab, sign in, tap **Bell ON**.
5. Confirm `CC-001` appears live with sound chime + highlight.
6. Tap **Accept & Start** → customer screen updates live to **Preparing**.
7. Tap **Print KOT** → verify 80mm thermal receipt layout in print preview.
8. Tap **Mark Ready** → customer screen updates live to **Ready**; test **WhatsApp** `wa.me` link.
9. Toggle **Paid** and tap **Complete** → customer sees **Completed** + "Share your experience" review link.
10. Double-check anti-fake rules: try ordering again within 30s (cooldown message) and toggle **Pause Ordering** from `/counter`.

---

## 6b. Smart dining flow (rewards, one running bill, check-ins)
1. In the SQL Editor run `supabase/schema.sql` again, then `supabase/engagement.sql`. Both are safe to re-run. Do this **before** deploying the matching site version.
2. In MagnetMation make an API key with `messages:send`, `contacts:read` and `webhooks:manage`, and put it in `.vercel/cococrumb.env`.
3. Run `node scripts/connect-whatsapp.mjs`. It subscribes the site to incoming messages and saves the signing secret in the same file without showing it.
4. Add the changed values to Vercel and redeploy.
5. In `/counter` → **Rewards**, choose the amounts and switch on what the owner agrees to. Welcome, feedback, loyalty and general offers all start **off**.

How it fits together: `supabase/engagement.sql` decides every reward and total; `api/session.ts` is the guest's only way in; `api/wa-webhook.ts` recognises a claim from the sender's own WhatsApp; `api/notify.ts` sends updates, check-ins and receipts. Check-ins go out while a counter page is open.

To use the engine for another cafe: run the same SQL in its own database, set its details in `src/data/business.ts`, and set its rules in `/counter`.

---

## 7. Security Summary
- **Server-side pricing only:** Client sends only `menuItemId` + `qty`; Postgres reads real prices from `menu_items`.
- **Zero anonymous PII leak:** `anon` has NO `SELECT` on `orders` or `order_items`. Customers can only read a single order via `get_order_status(uuid)` with masked mobile (`••••••4321`).
- **Locked RPC:** `place_order` is executable ONLY by `service_role` inside `/api/orders`, so IP rate limiting cannot be bypassed.
- **No reused tokens:** Cancelled and expired orders stay in `orders` so `CC-###` tokens are strictly sequential per IST day.

## 8. QR Standee Tip
Print two distinct standees (or one with **Order** + **Review** buttons):
- **Table / Counter Order QR:** `https://cococrumb.example/menu` (or table QR `/q/tbl-...`)
  Headline: *"Scan → Order → Get Token → Pay at Counter"*
- **Review QR:** `https://cococrumb.example/review`
