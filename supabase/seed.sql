-- ============================================================================
-- Coco Crumb Cafe — Menu Seed SQL (AUTO-GENERATED from src/data/menu.ts)
-- Run `npm run db:seed-sql` after editing menu.ts.
-- WARNING: Verify printed-menu vs live-site prices with the owner before go-live!
-- Total: 42 dishes, 42 orderable variants.
-- ============================================================================

insert into public.menu_items (
  id, dish_id, name, category, variant_label, price_paise, available, sort_order
)
values
  ('c1-r', 'c1', 'Chocolate Overloaded', 'cans', 'Regular', 9900, true, 1),
  ('c2-r', 'c2', 'Strawberry Crumb', 'cans', 'Regular', 7900, true, 2),
  ('c3-r', 'c3', 'Blueberry Bliss', 'cans', 'Regular', 7900, true, 3),
  ('c4-r', 'c4', 'KitKat Crunch', 'cans', 'Regular', 7900, true, 4),
  ('c5-r', 'c5', 'Biscoff Bliss', 'cans', 'Regular', 9900, true, 5),
  ('c6-r', 'c6', 'Oreo Crunch', 'cans', 'Regular', 7900, true, 6),
  ('k1-r', 'k1', 'Coco Duo', 'combos', 'Regular', 14900, true, 7),
  ('k2-r', 'k2', 'Try 3 Flavours', 'combos', 'Regular', 21900, true, 8),
  ('m1-r', 'm1', 'Steamed Momo', 'momos', 'Regular', 8000, true, 9),
  ('m3-r', 'm3', 'Fried Momo', 'momos', 'Regular', 10000, true, 10),
  ('m2-r', 'm2', 'Non-Veg Momo', 'momos', 'Regular', 10000, true, 11),
  ('m4-r', 'm4', 'Non-Veg Fried Momo', 'momos', 'Regular', 11000, true, 12),
  ('m5-r', 'm5', 'Kurkure Momo', 'momos', 'Regular', 13000, true, 13),
  ('m6-r', 'm6', 'Gravy Momo', 'momos', 'Regular', 10000, true, 14),
  ('m7-r', 'm7', 'Cheese Momo', 'momos', 'Regular', 14000, true, 15),
  ('b1-r', 'b1', 'Veg Burger', 'burgers', 'Regular', 5000, true, 16),
  ('b2-r', 'b2', 'Loaded Burger', 'burgers', 'Regular', 8000, true, 17),
  ('b3-r', 'b3', 'Non-Veg Burger', 'burgers', 'Regular', 7000, true, 18),
  ('b4-r', 'b4', 'Cheese Burger', 'burgers', 'Regular', 6500, true, 19),
  ('b5-r', 'b5', 'Burger Pocket', 'burgers', 'Regular', 4500, true, 20),
  ('f1-r', 'f1', 'Fries', 'fries', 'Regular', 7000, true, 21),
  ('f2-r', 'f2', 'Peri Peri Fries', 'fries', 'Regular', 8000, true, 22),
  ('f3-r', 'f3', 'Loaded Fries Bowl', 'fries', 'Regular', 13000, true, 23),
  ('f4-r', 'f4', 'Cheesy Fries', 'fries', 'Regular', 10000, true, 24),
  ('s1-r', 's1', 'White Sauce Pasta', 'pasta', 'Regular', 16000, true, 25),
  ('s2-r', 's2', 'Red Sauce Pasta', 'pasta', 'Regular', 14000, true, 26),
  ('g1-r', 'g1', 'Veg Maggi', 'maggi', 'Regular', 6000, true, 27),
  ('g2-r', 'g2', 'Plain Maggi', 'maggi', 'Regular', 4000, true, 28),
  ('g3-r', 'g3', 'Cheese Maggi', 'maggi', 'Regular', 7000, true, 29),
  ('w1-r', 'w1', 'Veg Sandwich', 'sandwiches', 'Regular', 6000, true, 30),
  ('w2-r', 'w2', 'Cheese Sandwich', 'sandwiches', 'Regular', 8000, true, 31),
  ('w3-r', 'w3', 'Jumbo Sandwich', 'sandwiches', 'Regular', 12000, true, 32),
  ('e1-r', 'e1', 'Hot Coffee', 'coffee', 'Regular', 4000, true, 33),
  ('e2-r', 'e2', 'Cold Coffee', 'coffee', 'Regular', 7000, true, 34),
  ('e3-r', 'e3', 'Chocolate Cold Coffee', 'coffee', 'Regular', 8000, true, 35),
  ('e4-r', 'e4', 'Paste Coffee', 'coffee', 'Regular', 6000, true, 36),
  ('e5-r', 'e5', 'Coco Cold Coffee', 'coffee', 'Regular', 6900, true, 37),
  ('p2-r', 'p2', 'Masala Tea', 'tea', 'Regular', 2500, true, 38),
  ('p1-r', 'p1', 'Regular Tea', 'tea', 'Regular', 2000, true, 39),
  ('v1-r', 'v1', 'Blueberry', 'beverages', 'Regular', 6000, true, 40),
  ('v2-r', 'v2', 'Ginger & Lemon Mojito', 'beverages', 'Regular', 7000, true, 41),
  ('v3-r', 'v3', 'Strawberry Mojito', 'beverages', 'Regular', 6000, true, 42)
on conflict (id) do update set
  dish_id = excluded.dish_id,
  name = excluded.name,
  category = excluded.category,
  variant_label = excluded.variant_label,
  price_paise = excluded.price_paise,
  sort_order = excluded.sort_order,
  updated_at = now();
