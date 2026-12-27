-- ============================================================================
-- Coco Crumb Cafe — Menu Seed SQL (AUTO-GENERATED from src/data/menu.ts)
-- Run `npm run db:seed-sql` after editing menu.ts.
-- WARNING: Verify printed-menu vs live-site prices with the owner before go-live!
-- Total: 7 dishes, 7 orderable variants.
-- ============================================================================

insert into public.menu_items (
  id, dish_id, name, category, variant_label, price_paise, available, sort_order
)
values
  ('c1-r', 'c1', 'Chocolate Overloaded', 'cans', 'Regular', 9900, true, 1),
  ('c2-r', 'c2', 'Strawberry Cream', 'cans', 'Regular', 7900, true, 2),
  ('c3-r', 'c3', 'Blueberry Bliss', 'cans', 'Regular', 7900, true, 3),
  ('c4-r', 'c4', 'KitKat Crunch', 'cans', 'Regular', 7900, true, 4),
  ('c5-r', 'c5', 'Lotus Biscoff', 'cans', 'Regular', 9900, true, 5),
  ('d1-r', 'd1', 'Chocolate Dessert Cup', 'cups', 'Regular', 6000, true, 6),
  ('d2-r', 'd2', 'Red Velvet Dessert Cup', 'cups', 'Regular', 6000, true, 7)
on conflict (id) do update set
  dish_id = excluded.dish_id,
  name = excluded.name,
  category = excluded.category,
  variant_label = excluded.variant_label,
  price_paise = excluded.price_paise,
  sort_order = excluded.sort_order,
  updated_at = now();
