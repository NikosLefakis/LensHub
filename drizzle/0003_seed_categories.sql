-- Reference data the app cannot work without (listings require a category). Idempotent.
INSERT INTO "category" ("name", "slug") VALUES
  ('DSLR Cameras', 'dslr-cameras'),
  ('Mirrorless Cameras', 'mirrorless-cameras'),
  ('Lenses', 'lenses'),
  ('Tripods', 'tripods'),
  ('Supports & Rigs', 'supports-and-rigs'),
  ('Lighting', 'lighting'),
  ('Memory Cards & Readers', 'memory-cards-and-readers'),
  ('Action Camera Accessories', 'action-camera-accessories'),
  ('Batteries & Chargers', 'batteries-and-chargers'),
  ('Remotes', 'remotes'),
  ('Viewfinders', 'viewfinders'),
  ('Adapters', 'adapters'),
  ('Grips', 'grips'),
  ('Optics', 'optics')
ON CONFLICT DO NOTHING;
