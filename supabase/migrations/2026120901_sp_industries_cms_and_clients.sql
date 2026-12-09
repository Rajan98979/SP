-- ==============================================================================
-- SP INDUSTRIES - Complete CMS, Catalogue, Clients & Storage Migration
-- Run once in Supabase SQL Editor (Project: spindustries-website / hcffjubfftqmtezyygbh)
-- Prerequisite: 20261208 migration (private schema, private.is_admin(), private.set_updated_at())
-- ==============================================================================

-- 1. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 120),
  slug text NOT NULL UNIQUE,
  short_tag text NOT NULL DEFAULT 'Industrial Door Series',
  description text NOT NULL DEFAULT '',
  image text NOT NULL DEFAULT '/images/door-heavy-duty.png',
  icon_name text NOT NULL DEFAULT 'Shield',
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  seo_title text NOT NULL DEFAULT '',
  seo_description text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS categories_order_idx ON public.categories (display_order, is_active);

DROP TRIGGER IF EXISTS categories_updated_at ON public.categories;
CREATE TRIGGER categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 2. Products Table
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 180),
  slug text NOT NULL UNIQUE,
  sku text NOT NULL DEFAULT '',
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  category_slug text NOT NULL DEFAULT '',
  short_description text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  images jsonb NOT NULL DEFAULT '["/images/door-heavy-duty.png"]'::jsonb,
  specifications jsonb NOT NULL DEFAULT '[]'::jsonb,
  specs_disclaimer text NOT NULL DEFAULT 'Illustrative engineering specification. Custom thicknesses, dimensions, and hardware packages are fabricated to project requirements.',
  available_sizes jsonb NOT NULL DEFAULT '[]'::jsonb,
  materials jsonb NOT NULL DEFAULT '[]'::jsonb,
  finishes jsonb NOT NULL DEFAULT '[]'::jsonb,
  applications jsonb NOT NULL DEFAULT '[]'::jsonb,
  key_features jsonb NOT NULL DEFAULT '[]'::jsonb,
  fire_rating text NOT NULL DEFAULT '',
  acoustic_rating text NOT NULL DEFAULT '',
  lead_time text NOT NULL DEFAULT 'Project-scheduled manufacturing lead time',
  brochure_url text NOT NULL DEFAULT '',
  is_featured boolean NOT NULL DEFAULT false,
  is_product_of_month boolean NOT NULL DEFAULT false,
  is_new_arrival boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  view_count integer NOT NULL DEFAULT 0,
  seo jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS products_cat_idx ON public.products (category_id, is_active, display_order);
CREATE INDEX IF NOT EXISTS products_featured_idx ON public.products (is_featured, is_active);

DROP TRIGGER IF EXISTS products_updated_at ON public.products;
CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 3. Services Table
CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 2 AND 140),
  slug text NOT NULL UNIQUE,
  short_description text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  icon_name text NOT NULL DEFAULT 'Wrench',
  image text NOT NULL DEFAULT '/images/hero-manufacturing-plant.png',
  deliverables jsonb NOT NULL DEFAULT '[]'::jsonb,
  process_steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  industries jsonb NOT NULL DEFAULT '[]'::jsonb,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS services_order_idx ON public.services (display_order, is_active);

DROP TRIGGER IF EXISTS services_updated_at ON public.services;
CREATE TRIGGER services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 4. Projects & Gallery Table
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 2 AND 180),
  slug text NOT NULL UNIQUE,
  sector text NOT NULL DEFAULT 'Manufacturing',
  location text NOT NULL DEFAULT 'Demonstration Layout',
  completion_year text NOT NULL DEFAULT 'Demonstration Showcase',
  door_types_used jsonb NOT NULL DEFAULT '[]'::jsonb,
  scope_summary text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  images jsonb NOT NULL DEFAULT '["/images/project-facility-corridor.png"]'::jsonb,
  client_label text NOT NULL DEFAULT 'Demonstration Project Showcase',
  is_demonstration boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS projects_active_idx ON public.projects (is_active, is_demonstration, display_order);

DROP TRIGGER IF EXISTS projects_updated_at ON public.projects;
CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 5. Clients Table (Managed strictly by Admin; empty until verified clients are added)
CREATE TABLE IF NOT EXISTS public.clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 140),
  sector text NOT NULL DEFAULT 'Manufacturing',
  logo_url text NOT NULL DEFAULT '',
  website_url text NOT NULL DEFAULT '',
  project_summary text NOT NULL DEFAULT '',
  is_verified boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS clients_active_idx ON public.clients (is_active, is_verified, display_order);

DROP TRIGGER IF EXISTS clients_updated_at ON public.clients;
CREATE TRIGGER clients_updated_at
  BEFORE UPDATE ON public.clients
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 6. Testimonials Table
CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name text NOT NULL CHECK (char_length(btrim(author_name)) BETWEEN 2 AND 120),
  role text NOT NULL DEFAULT 'Facility Engineering Lead',
  company_label text NOT NULL DEFAULT '',
  sector text NOT NULL DEFAULT 'Industrial Manufacturing',
  rating integer NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  quote text NOT NULL CHECK (char_length(btrim(quote)) BETWEEN 5 AND 1200),
  is_verified boolean NOT NULL DEFAULT false,
  is_sample_template boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS testimonials_active_idx ON public.testimonials (is_active, is_verified, display_order);

DROP TRIGGER IF EXISTS testimonials_updated_at ON public.testimonials;
CREATE TRIGGER testimonials_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 7. Promotional Banners & Hero Slides Table
CREATE TABLE IF NOT EXISTS public.promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 2 AND 180),
  subtitle text NOT NULL DEFAULT '',
  badge_text text NOT NULL DEFAULT 'INDUSTRIAL CAMPAIGN',
  description text NOT NULL DEFAULT '',
  offer_code text NOT NULL DEFAULT '',
  cta_text text NOT NULL DEFAULT 'Explore Solution',
  cta_link text NOT NULL DEFAULT '/products',
  banner_image text NOT NULL DEFAULT '/images/hero-heavy-doors.png',
  placement text NOT NULL DEFAULT 'promo_section' CHECK (placement IN ('hero_slide', 'top_strip', 'promo_section', 'product_spotlight', 'new_arrival')),
  linked_product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  accent_theme text NOT NULL DEFAULT 'navy',
  start_date timestamptz,
  end_date timestamptz,
  priority integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  click_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS promotions_active_idx ON public.promotions (placement, is_active, priority DESC);
CREATE INDEX IF NOT EXISTS promotions_linked_product_idx ON public.promotions (linked_product_id) WHERE linked_product_id IS NOT NULL;

DROP TRIGGER IF EXISTS promotions_updated_at ON public.promotions;
CREATE TRIGGER promotions_updated_at
  BEFORE UPDATE ON public.promotions
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 8. Company Settings (Singleton Website Content & SEO Configuration)
CREATE TABLE IF NOT EXISTS public.company_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton_key text NOT NULL UNIQUE DEFAULT 'primary',
  company_name text NOT NULL DEFAULT 'SP INDUSTRIES',
  tagline text NOT NULL DEFAULT 'Heavy Doors Manufacturing & Industrial Solutions',
  hero_headline text NOT NULL DEFAULT 'ENGINEERING STRONGER SPACES WITH SP INDUSTRIES',
  hero_subheadline text NOT NULL DEFAULT 'Premium Heavy-Duty Doors. Reliable Industrial Solutions. Built for Strength, Safety and Performance.',
  about_summary text NOT NULL DEFAULT '',
  mission text NOT NULL DEFAULT '',
  vision text NOT NULL DEFAULT '',
  history_summary text NOT NULL DEFAULT '',
  quality_commitment text NOT NULL DEFAULT '',
  safety_commitment text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT 'Plot No. [Editable Placeholder], Industrial Estate Phase II',
  city text NOT NULL DEFAULT 'Industrial Hub (Editable)',
  state text NOT NULL DEFAULT 'Maharashtra (Editable)',
  country text NOT NULL DEFAULT 'India',
  postal_code text NOT NULL DEFAULT '400000',
  phone text NOT NULL DEFAULT '+91-000-000-0000 (Placeholder)',
  secondary_phone text NOT NULL DEFAULT '',
  whatsapp_number text NOT NULL DEFAULT '910000000000',
  email text NOT NULL DEFAULT 'info@spindustries-example.com',
  sales_email text NOT NULL DEFAULT 'sales@spindustries-example.com',
  business_hours text NOT NULL DEFAULT 'Monday - Saturday: 09:00 AM - 06:30 PM (Editable)',
  map_embed_url text NOT NULL DEFAULT 'https://www.openstreetmap.org/export/embed.html?bbox=72.80%2C19.05%2C72.95%2C19.15&layer=mapnik',
  google_maps_link text NOT NULL DEFAULT 'https://maps.google.com/?q=Industrial+Estate',
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  analytics jsonb NOT NULL DEFAULT '{}'::jsonb,
  seo_defaults jsonb NOT NULL DEFAULT '{}'::jsonb,
  general_brochure_url text NOT NULL DEFAULT '/api/products/catalogue.pdf',
  certifications jsonb NOT NULL DEFAULT '[]'::jsonb,
  awards jsonb NOT NULL DEFAULT '[]'::jsonb,
  team_members jsonb NOT NULL DEFAULT '[]'::jsonb,
  manufacturing_capabilities jsonb NOT NULL DEFAULT '[]'::jsonb,
  why_choose_us jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS company_settings_updated_at ON public.company_settings;
CREATE TRIGGER company_settings_updated_at
  BEFORE UPDATE ON public.company_settings
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- 9. Safe Narrow RPCs for Anonymous Click / View Tracking (without granting UPDATE to anon)
CREATE OR REPLACE FUNCTION public.track_promotion_click(promo_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  UPDATE public.promotions
  SET click_count = click_count + 1
  WHERE id = promo_id AND is_active = true;
$$;

CREATE OR REPLACE FUNCTION public.track_product_view(p_slug text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  UPDATE public.products
  SET view_count = view_count + 1
  WHERE slug = p_slug AND is_active = true;
$$;

REVOKE ALL ON FUNCTION public.track_promotion_click(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.track_promotion_click(uuid) TO anon, authenticated;
REVOKE ALL ON FUNCTION public.track_product_view(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.track_product_view(text) TO anon, authenticated;

-- 10. Least-Privilege Grants & Row Level Security on All CMS Tables
REVOKE ALL ON public.categories, public.products, public.services, public.projects, public.clients, public.testimonials, public.promotions, public.company_settings FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.categories, public.products, public.services, public.projects, public.clients, public.testimonials, public.promotions, public.company_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories, public.products, public.services, public.projects, public.clients, public.testimonials, public.promotions, public.company_settings TO authenticated;
GRANT ALL ON public.categories, public.products, public.services, public.projects, public.clients, public.testimonials, public.promotions, public.company_settings TO service_role;

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;

-- Public Read (Active items) + Admin Full Read/Write Policies
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['categories', 'products', 'services', 'projects', 'clients', 'testimonials', 'promotions'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Public reads active %s" ON public.%I', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Public anon reads active %s" ON public.%I', tbl, tbl);
    EXECUTE format('CREATE POLICY "Public anon reads active %s" ON public.%I FOR SELECT TO anon USING (is_active = true)', tbl, tbl);

    EXECUTE format('DROP POLICY IF EXISTS "Authenticated reads %s" ON public.%I', tbl, tbl);
    EXECUTE format('CREATE POLICY "Authenticated reads %s" ON public.%I FOR SELECT TO authenticated USING (is_active = true OR (select private.is_admin()))', tbl, tbl);

    EXECUTE format('DROP POLICY IF EXISTS "Admins manage %s insert" ON public.%I', tbl, tbl);
    EXECUTE format('CREATE POLICY "Admins manage %s insert" ON public.%I FOR INSERT TO authenticated WITH CHECK ((select private.is_admin()))', tbl, tbl);

    EXECUTE format('DROP POLICY IF EXISTS "Admins manage %s update" ON public.%I', tbl, tbl);
    EXECUTE format('CREATE POLICY "Admins manage %s update" ON public.%I FOR UPDATE TO authenticated USING ((select private.is_admin())) WITH CHECK ((select private.is_admin()))', tbl, tbl);

    EXECUTE format('DROP POLICY IF EXISTS "Admins manage %s delete" ON public.%I', tbl, tbl);
    EXECUTE format('CREATE POLICY "Admins manage %s delete" ON public.%I FOR DELETE TO authenticated USING ((select private.is_admin()))', tbl, tbl);
  END LOOP;
END $$;

DROP POLICY IF EXISTS "Public reads company settings" ON public.company_settings;
CREATE POLICY "Public reads company settings"
  ON public.company_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins insert company settings" ON public.company_settings;
CREATE POLICY "Admins insert company settings"
  ON public.company_settings FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

DROP POLICY IF EXISTS "Admins update company settings" ON public.company_settings;
CREATE POLICY "Admins update company settings"
  ON public.company_settings FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

DROP POLICY IF EXISTS "Admins delete company settings" ON public.company_settings;
CREATE POLICY "Admins delete company settings"
  ON public.company_settings FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- 11. Storage Bucket & RLS for Admin Image / PDF Uploads
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'sp-media',
  'sp-media',
  true,
  15728640,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view SP media" ON storage.objects;
CREATE POLICY "Public can view SP media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'sp-media');

DROP POLICY IF EXISTS "Admins can upload SP media" ON storage.objects;
CREATE POLICY "Admins can upload SP media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'sp-media' AND (select private.is_admin()));

DROP POLICY IF EXISTS "Admins can update SP media" ON storage.objects;
CREATE POLICY "Admins can update SP media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'sp-media' AND (select private.is_admin()))
  WITH CHECK (bucket_id = 'sp-media' AND (select private.is_admin()));

DROP POLICY IF EXISTS "Admins can delete SP media" ON storage.objects;
CREATE POLICY "Admins can delete SP media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'sp-media' AND (select private.is_admin()));

-- ==============================================================================
-- 12. Idempotent Initial Content Seed (10 Categories, 10 Products, 7 Services,
--     4 Demonstration Projects, 2 Testimonial Placeholders, 7 Promotions, Settings)
-- ==============================================================================

INSERT INTO public.categories (name, slug, short_tag, description, image, icon_name, display_order) VALUES
  ('Heavy Duty Industrial Doors', 'heavy-duty-industrial-doors', 'High-Impact & Plant Access', 'Reinforced thick-gauge steel doorsets engineered for high-traffic industrial bays, heavy machinery corridors, and demanding plant operations.', '/images/door-heavy-duty.png', 'Shield', 1),
  ('Industrial Steel Doors', 'industrial-steel-doors', 'Commercial & Plant Flush Steel', 'Precision-formed galvanized and stainless steel doorsets with honeycomb, mineral wool, or polyurethane core options.', '/images/door-steel-commercial.png', 'Layers', 2),
  ('Fire-Rated Doors', 'fire-rated-doors', 'Compartmentation & Egress', 'Engineered fire-resistant steel doorsets configured with intumescent perimeter seals, vision lites, and panic egress hardware.', '/images/door-fire-rated.png', 'Flame', 3),
  ('Cleanroom Doors', 'cleanroom-doors', 'Hygienic & Airtight Modular', 'Flush-glazed, contamination-resistant cleanroom doorsets designed for pharmaceutical, biotech, healthcare, and electronics zones.', '/images/door-cleanroom.png', 'Sparkles', 4),
  ('Acoustic Doors', 'acoustic-doors', 'High-STC Noise Containment', 'Multi-layered sound-attenuating doorsets fitted with dual compression gaskets and drop seals for machinery rooms and test labs.', '/images/door-acoustic.png', 'VolumeX', 5),
  ('Sliding Industrial Doors', 'sliding-industrial-doors', 'Wide-Span Overhead Track', 'Heavy-gauge manual and motorized horizontal sliding steel doors built for large warehouse bays and forklift passages.', '/images/door-sliding-auto.png', 'ArrowLeftRight', 6),
  ('Automatic Industrial Doors', 'automatic-industrial-doors', 'Automated Sensor & Interlock', 'Motor-driven industrial swing and sliding doors integrated with access control, interlock logic, radar sensors, and safety edges.', '/images/door-sliding-auto.png', 'Cpu', 7),
  ('Customized Heavy Doors', 'customized-heavy-doors', 'Bespoke Oversized Fabrication', 'Made-to-order non-standard dimensions, heavy crane-access portals, split dutch leaves, and specialized framing profiles.', '/images/hero-heavy-doors.png', 'Sliders', 8),
  ('Security Doors', 'security-doors', 'Multi-Point Reinforced Locking', 'Heavy plate-reinforced security doors with multi-bolt locking mechanisms, anti-pry astragals, and tamper-resistant hinges.', '/images/door-security-special.png', 'Lock', 9),
  ('Special-Purpose Industrial Doors', 'special-purpose-industrial-doors', 'Hermetic, Blast & Cold-Zone', 'Engineered access barriers for pressure-sealed containment, radiation/X-ray shielding, insulated cold storage, and blast zones.', '/images/door-security-special.png', 'ShieldAlert', 10)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.products (
  name, slug, sku, category_id, category_slug, short_description, description, images,
  specifications, available_sizes, materials, finishes, applications, key_features,
  fire_rating, acoustic_rating, lead_time, is_featured, is_product_of_month, is_new_arrival, display_order
)
SELECT
  p.name, p.slug, p.sku, c.id, p.category_slug, p.short_description, p.description, p.images,
  p.specifications, p.available_sizes, p.materials, p.finishes, p.applications, p.key_features,
  p.fire_rating, p.acoustic_rating, p.lead_time, p.is_featured, p.is_product_of_month, p.is_new_arrival, p.display_order
FROM (VALUES
  (
    'SP-HD900 Heavy-Duty Reinforced Double Industrial Door',
    'sp-hd900-heavy-duty-reinforced-double-door',
    'SP-HD900',
    'heavy-duty-industrial-doors',
    'Flagship twin-leaf reinforced galvanized steel doorset engineered for heavy forklift corridors, main plant entries, and extreme duty cycles.',
    'The SP-HD900 Heavy-Duty Industrial Double Door is built for high-traffic production bays and structural plant openings that demand continuous mechanical resilience. Constructed from heavy-gauge galvanized steel skins over a reinforced internal Z-channel stiffener lattice and high-density mineral wool core.',
    '["/images/door-heavy-duty.png","/images/hero-heavy-doors.png"]'::jsonb,
    '[{"label":"Door Leaf Thickness","value":"55 - 65","unit":"mm (Illustrative)","isIllustrative":true},{"label":"Face Sheet Gauge","value":"1.6 - 2.0 (GI / CRCA)","unit":"mm (Illustrative)","isIllustrative":true},{"label":"Frame Profile Thickness","value":"2.0 - 2.5","unit":"mm Pressed Steel","isIllustrative":true},{"label":"Core Infill Options","value":"High-Density Mineral Wool / Honeycomb / PUF","unit":"","isIllustrative":true},{"label":"Hinge Hardware","value":"4x Heavy-Duty SS304 Ball-Bearing Hinges per Leaf","unit":"","isIllustrative":true}]'::jsonb,
    '["1800 x 2100 mm","2000 x 2400 mm","2400 x 2700 mm","Custom Opening up to 3600 x 3500 mm"]'::jsonb,
    '["Galvanized Steel (GI)","Stainless Steel (SS304 / SS316)","Cold Rolled Carbon Steel"]'::jsonb,
    '["RAL 5003 Sapphire Navy Powder Coat","Industrial Steel Grey","Brushed Stainless Steel"]'::jsonb,
    '["Manufacturing Plants","Warehousing & Logistics","Automotive Assembly Lines","Heavy Engineering Bays"]'::jsonb,
    '["Internal steel channel reinforcement grid for superior torsional rigidity","Heavy-duty stainless steel kickplates and collision bumper rails available","Compatible with panic exit push bars, heavy door closers, and access control strikes","Factory pre-hung alignment for rapid on-site installation"]'::jsonb,
    'Optional 60 / 120 Min Project-Configured', 'Up to 38 dB (Illustrative)', '3 - 5 Weeks (Project-Dependent)', true, true, false, 1
  ),
  (
    'SP-ST450 Flush Commercial & Plant Steel Doorset',
    'sp-st450-flush-industrial-steel-doorset',
    'SP-ST450',
    'industrial-steel-doors',
    'Versatile single and double flush steel utility doorset featuring optional ventilation louvers and safety vision panels.',
    'Designed for plant offices, electrical switchrooms, utility shafts, and commercial service corridors, the SP-ST450 Industrial Steel Doorset delivers clean architectural lines paired with rugged galvanized steel construction.',
    '["/images/door-steel-commercial.png","/images/project-facility-corridor.png"]'::jsonb,
    '[{"label":"Door Leaf Thickness","value":"46","unit":"mm (Illustrative)","isIllustrative":true},{"label":"Sheet Steel Gauge","value":"1.2 / 1.6","unit":"mm GI Sheet","isIllustrative":true},{"label":"Frame Gauge","value":"1.6","unit":"mm Double Rebated","isIllustrative":true}]'::jsonb,
    '["900 x 2100 mm","1000 x 2100 mm","1200 x 2100 mm","1800 x 2100 mm"]'::jsonb,
    '["Hot-Dip Galvanized Steel","SS304 Optional"]'::jsonb,
    '["Textured Steel Grey","Navy Blue RAL 5011","Custom RAL Shades"]'::jsonb,
    '["Electrical & Utility Rooms","Plant Corridors","Commercial Facilities","Maintenance Bays"]'::jsonb,
    '["Seamless lock-seam or TIG-welded edge construction","Pre-punched mortise & lever hardware pockets for uniform fitment","Optional acoustic drop-bottom seal and vision window"]'::jsonb,
    'Non-Rated Standard (Upgradable)', 'Up to 32 dB (Illustrative)', '2 - 4 Weeks', true, false, false, 2
  ),
  (
    'SP-FR120 Fire-Rated Emergency Exit Steel Door',
    'sp-fr120-fire-rated-emergency-exit-door',
    'SP-FR120',
    'fire-rated-doors',
    'High-integrity fire-barrier steel doorset equipped with intumescent perimeter seals, wired vision glass, and panic egress hardware.',
    'Engineered to isolate fire hazards and safeguard emergency evacuation routes across industrial plants, pharmaceutical blocks, and commercial buildings. Built with high-density ceramic/mineral wool insulation core and heat-expanding intumescent strips.',
    '["/images/door-fire-rated.png","/images/hero-heavy-doors.png"]'::jsonb,
    '[{"label":"Illustrative Integrity Class","value":"60 / 120 Min Configurations","unit":"Project-Specified","isIllustrative":true},{"label":"Leaf Thickness","value":"50 - 60","unit":"mm (Illustrative)","isIllustrative":true},{"label":"Perimeter Sealing","value":"Intumescent Thermal Strip + Smoke Seal","unit":"","isIllustrative":true}]'::jsonb,
    '["1000 x 2100 mm","1200 x 2200 mm","1800 x 2100 mm","2000 x 2400 mm"]'::jsonb,
    '["Galvanized Steel 1.2-1.6 mm","Mineral Wool Thermal Core"]'::jsonb,
    '["Signal Red / Safety Navy Powder Coat","Industrial Grey Epoxy Finish"]'::jsonb,
    '["Fire Stairwells","Boiler & Transformer Rooms","Chemical Storage Partitioning","Factory Exit Corridors"]'::jsonb,
    '["Heat-activated expanding intumescent edge seal restricts smoke and flame spread","Clear fire-rated wired or ceramic vision panel for corridor visibility","Heavy-duty hydraulic door closer ensures positive self-latching"]'::jsonb,
    'Illustrative: 60-120 Min Configuration', 'Up to 36 dB (Illustrative)', '3 - 5 Weeks', true, false, false, 3
  ),
  (
    'SP-CR300 Modular Flush Cleanroom Steel Door',
    'sp-cr300-modular-cleanroom-steel-door',
    'SP-CR300',
    'cleanroom-doors',
    'Zero-ledge hygienic flush doorset with double-glazed flush vision glass and airtight silicone perimeter sealing for controlled environments.',
    'Tailored for modular cleanroom partitions and GMP environments, the SP-CR300 eliminates dust traps with completely flush glazing beads, smooth antibacterial powder coating, and automatic drop-bottom air sealing.',
    '["/images/door-cleanroom.png","/images/hero-cleanroom-doors.png"]'::jsonb,
    '[{"label":"Leaf Thickness","value":"50","unit":"mm Flush Panel Integration","isIllustrative":true},{"label":"Vision Window","value":"Double-Glazed Flush Toughened Glass","unit":"","isIllustrative":true},{"label":"Interlock Readiness","value":"Pre-wired Conduit for Mag-Lock & LED Status","unit":"","isIllustrative":true}]'::jsonb,
    '["900 x 2100 mm","1000 x 2100 mm","1500 x 2100 mm","1800 x 2200 mm"]'::jsonb,
    '["Pre-Coated GI Steel","SS304 / SS316 Grade Stainless Steel"]'::jsonb,
    '["Cleanroom Off-White + Navy Trim","Antibacterial Powder Coat","Satin Brushed SS"]'::jsonb,
    '["Pharmaceutical Manufacturing","Biotech Laboratories","Hospital Operation Zones","Food Processing Clean Areas"]'::jsonb,
    '["Totally flush frame-to-wall profile prevents particulate accumulation","Supports 2-door and 3-door electromagnetic airlock interlocking systems","Chemical-resistant finish withstands routine sanitization wipe-downs"]'::jsonb,
    'Optional 60 Min Core Variant', 'Up to 35 dB (Illustrative)', '3 - 4 Weeks', true, false, true, 4
  ),
  (
    'SP-AC48 Acoustic Soundproof Industrial Steel Door',
    'sp-ac48-acoustic-soundproof-steel-door',
    'SP-AC48',
    'acoustic-doors',
    'High-mass multi-composite acoustic steel doorset engineered with dual compression seals and cam-lift hinges for extreme noise reduction.',
    'Built for generator enclosures, engine test cells, compressor halls, and industrial control rooms, the SP-AC48 pairs damped steel mass layers with continuous magnetic/compression perimeter gaskets to dramatically attenuate airborne sound transmission.',
    '["/images/door-acoustic.png","/images/hero-heavy-doors.png"]'::jsonb,
    '[{"label":"Illustrative Acoustic Target","value":"STC 42 - 48","unit":"dB (Configuration Dependent)","isIllustrative":true},{"label":"Leaf Thickness","value":"68 - 80","unit":"mm Multi-Layer Core","isIllustrative":true},{"label":"Gasket System","value":"Dual Perimeter EPDM Compression Seals","unit":"","isIllustrative":true}]'::jsonb,
    '["1000 x 2100 mm","1200 x 2200 mm","1800 x 2400 mm","Custom Engineered Portals"]'::jsonb,
    '["Heavy-Gauge Acoustic Damped Steel","Multi-Layer Acoustic Core"]'::jsonb,
    '["Slate Navy Industrial Coat","Matte Charcoal Steel"]'::jsonb,
    '["Turbine & Generator Rooms","Acoustic Testing Labs","Automotive Dyno Bays","Control Rooms"]'::jsonb,
    '["Cam-lift hinges ensure airtight threshold compression upon closing","Optional acoustic laminated double vision glass port","Minimal flanking transmission through grouted heavy steel frame"]'::jsonb,
    'Optional Fire + Acoustic Combo', 'Illustrative: STC 42-48 dB', '4 - 6 Weeks', true, false, true, 5
  ),
  (
    'SP-SL800 Heavy-Duty Horizontal Sliding Industrial Door',
    'sp-sl800-horizontal-sliding-industrial-door',
    'SP-SL800',
    'sliding-industrial-doors',
    'Wide-span manual or motorized sliding steel door on precision overhead galvanized roller tracks for high-bay factories and warehouses.',
    'Engineered to seal large factory bays without consuming swing floor area. The SP-SL800 features modular vertical ribbed steel panels suspended from heavy-duty sealed bearing trolleys inside a reinforced overhead track beam.',
    '["/images/door-sliding-auto.png","/images/hero-manufacturing-plant.png"]'::jsonb,
    '[{"label":"Span Capacity","value":"Up to 6000 x 5000","unit":"mm (Illustrative)","isIllustrative":true},{"label":"Panel Thickness","value":"60 - 80","unit":"mm Insulated Steel","isIllustrative":true},{"label":"Operation Mode","value":"Manual Push / Chain Hoist / Motorized PLC","unit":"","isIllustrative":true}]'::jsonb,
    '["2500 x 3000 mm","3500 x 4000 mm","4500 x 4500 mm","Custom Mega-Bay Spans"]'::jsonb,
    '["Ribbed Galvanized Steel","PUF / Rockwool Core"]'::jsonb,
    '["Deep Navy + Safety Yellow Bumper Edge","Metallic Silver-Grey"]'::jsonb,
    '["Logistics & Warehousing","Loading Docks","Shipbuilding & Aerospace Hangars","Automotive Paint Shops"]'::jsonb,
    '["Zero floor-track obstruction option with concealed floor guide rollers","Safety edge bumper stops and emergency manual declutch mechanism","Available in single-slide and bi-parting center-opening configurations"]'::jsonb,
    'Optional Fusible-Link Fire Sliding Variant', 'Up to 34 dB (Illustrative)', '4 - 6 Weeks', true, false, false, 6
  ),
  (
    'SP-AT600 Automated PLC-Interlocked Industrial Access Door',
    'sp-at600-automated-industrial-door',
    'SP-AT600',
    'automatic-industrial-doors',
    'Brushless DC motorized automatic swing or sliding industrial door with radar motion sensors, safety beams, and RFID/interlock control.',
    'Combines heavy steel door resilience with hands-free industrial automation. Equipped with high-torque brushless drive units rated for continuous duty, dual photocell safety curtains, and programmable opening speeds.',
    '["/images/door-sliding-auto.png","/images/hero-cleanroom-doors.png"]'::jsonb,
    '[{"label":"Drive Unit","value":"24V Brushless Heavy-Duty Industrial Operator","unit":"","isIllustrative":true},{"label":"Activation Options","value":"Microwave Radar / RFID / Push-Plate / PLC Signal","unit":"","isIllustrative":true}]'::jsonb,
    '["1200 x 2200 mm","1800 x 2400 mm","2400 x 2800 mm","3000 x 3200 mm"]'::jsonb,
    '["Powder-Coated GI Steel","SS304 Cleanroom Grade"]'::jsonb,
    '["Corporate Navy RAL 5003","Brushed Stainless Steel"]'::jsonb,
    '["Automated AGV Corridors","Cleanroom Airlocks","Food Processing Lines","High-Traffic Warehouses"]'::jsonb,
    '["Seamless hands-free traffic flow for forklifts, trolleys, and AGVs","Adjustable hold-open timers and cleanroom interlock integration","Manual break-out or clutch release during power outages"]'::jsonb,
    'Fail-Safe Fire Alarm Integration Ready', 'Up to 34 dB (Illustrative)', '4 - 6 Weeks', false, false, true, 7
  ),
  (
    'SP-CS950 Custom Oversized & Split-Portal Heavy Steel Door',
    'sp-cs950-custom-oversized-heavy-steel-door',
    'SP-CS950',
    'customized-heavy-doors',
    'Engineered-to-order oversized portals, crane-way doors, transom panels, and asymmetric unequal-leaf doorsets.',
    'When standard doorway sizes fall short, SP INDUSTRIES fabricates bespoke structural steel doorsets engineered directly from site structural drawings—including removable transoms for machinery rigging and unequal traffic/equipment leaf ratios.',
    '["/images/hero-heavy-doors.png","/images/hero-manufacturing-plant.png"]'::jsonb,
    '[{"label":"Custom Width / Height","value":"Fabricated to Exact Site Aperture Drawings","unit":"","isIllustrative":true},{"label":"Structural Reinforcement","value":"Tubular Steel Stiffener Subframe","unit":"","isIllustrative":true}]'::jsonb,
    '["Custom Engineered 900 mm to 6000 mm+"]'::jsonb,
    '["2.0-3.0 mm Heavy Plate Steel","GI / Corten / Stainless Options"]'::jsonb,
    '["Zinc-Rich Marine Primer + Polyurethane Topcoat","Custom RAL"]'::jsonb,
    '["Heavy Equipment Rigging Bays","Power Substations","Process Refineries","Custom Construction Retrofits"]'::jsonb,
    '["Site measurement & CAD general arrangement (GA) drawing support","Removable bolted top panels for seasonal crane/transformer entry","Engineered weight-balanced pivot or thrust-bearing hinge systems"]'::jsonb,
    'Custom Project-Specified', 'Custom Project-Specified', '5 - 7 Weeks', false, false, false, 8
  ),
  (
    'SP-SC700 High-Security Multi-Bolt Industrial Steel Door',
    'sp-sc700-high-security-industrial-steel-door',
    'SP-SC700',
    'security-doors',
    'Forced-entry resistant heavy plate steel security door featuring 3-way multi-bolt locking and anti-pry hinge dog-bolts.',
    'Purpose-built for restricted plant control hubs, high-value inventory vaults, data server rooms, and bonded industrial storage. Heavy outer armor skin, anti-drill lock plates, and full-length interlocking astragals deter mechanical attack.',
    '["/images/door-security-special.png","/images/door-heavy-duty.png"]'::jsonb,
    '[{"label":"Leaf Construction","value":"2.0 - 3.0 mm Steel Armor Skin + Internal Grid","unit":"","isIllustrative":true},{"label":"Locking System","value":"3-Way Multi-Point Deadbolt + Anti-Drill Escutcheon","unit":"","isIllustrative":true}]'::jsonb,
    '["1000 x 2100 mm","1200 x 2200 mm","1800 x 2400 mm"]'::jsonb,
    '["Heavy Structural Carbon Steel","Hardened Manganese Lock Guard"]'::jsonb,
    '["Matte Charcoal Navy","Armored Graphite Powder Coat"]'::jsonb,
    '["High-Value Storage Vaults","IT & SCADA Control Rooms","Defense & Aerospace Contractors","Substation Control Bays"]'::jsonb,
    '["Full-height anti-jemmy lip protects latch gap against prying","Compatible with electronic access logs and interlock switches","Heavy concealed frame anchors into RCC concrete walls"]'::jsonb,
    'Optional Dual Fire + Security Build', 'Up to 40 dB (Illustrative)', '4 - 6 Weeks', false, false, false, 9
  ),
  (
    'SP-SP900 Hermetic Pressure-Sealed & Cold-Zone Door',
    'sp-sp900-hermetic-special-purpose-door',
    'SP-SP900',
    'special-purpose-industrial-doors',
    'Specialized pneumatic/cam-compression hermetic doorset and thermal cold-chain door for containment labs and temperature-controlled zones.',
    'Engineered for mission-critical containment facilities, negative/positive differential cleanrooms, and insulated cold processing chambers requiring near-zero air leakage or thermal bridging.',
    '["/images/door-cleanroom.png","/images/door-security-special.png"]'::jsonb,
    '[{"label":"Sealing Mechanism","value":"4-Sided Silicone Compression / Inflatable Gasket Option","unit":"","isIllustrative":true},{"label":"Thermal Insulation (Cold)","value":"High-Density PUF Core 80-120 mm (Illustrative)","unit":"","isIllustrative":true}]'::jsonb,
    '["1000 x 2100 mm","1400 x 2200 mm","2000 x 2500 mm"]'::jsonb,
    '["SS304 / SS316 Stainless Steel","High-Density Thermal Core"]'::jsonb,
    '["Hairline Brushed SS304","Sterile White / Navy Cleanroom Finish"]'::jsonb,
    '["BSL Containment Laboratories","Food Cold Storage & Blast Chillers","Radiology / Shielded Rooms","Precision Metrology Labs"]'::jsonb,
    '["Thermal break frame option prevents condensation in cold-chain facilities","Airtight compression cam handles preserve room pressure gradients","Optional lead-lined core configuration for imaging/X-ray protection"]'::jsonb,
    'Project-Specified Variant', 'Up to 40 dB (Illustrative)', '4 - 6 Weeks', false, false, false, 10
  )
) AS p(name, slug, sku, category_slug, short_description, description, images, specifications, available_sizes, materials, finishes, applications, key_features, fire_rating, acoustic_rating, lead_time, is_featured, is_product_of_month, is_new_arrival, display_order)
JOIN public.categories c ON c.slug = p.category_slug
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.services (title, slug, short_description, description, icon_name, image, deliverables, process_steps, industries, display_order) VALUES
  ('Custom Door Manufacturing', 'custom-door-manufacturing', 'Precision CNC sheet-metal fabrication, internal structural reinforcement, welding, and industrial powder-coating tailored to exact project specifications.', 'Our manufacturing workflow combines CNC laser cutting, multi-axis press-brake forming, precision TIG/MIG welding, and multi-stage powder coating to produce doorsets engineered for decades of industrial operation.', 'Factory', '/images/hero-manufacturing-plant.png', '["Project-specific General Arrangement (GA) CAD drawings","Custom door frame profiles for RCC, brick, or modular wall panels","Factory-fitted hardware cutouts and reinforcement plates"]'::jsonb, '[{"stepNumber":1,"title":"Specification & Drawing Sign-Off","description":"Verify wall openings, swing direction, and operational duty class."},{"stepNumber":2,"title":"CNC Fabrication & Assembly","description":"Laser cutting, bending, infill bonding, and robotic/manual precision welding."},{"stepNumber":3,"title":"Surface Treatment & QC","description":"Multi-stage pre-treatment, powder coating, and hardware fitment inspection."}]'::jsonb, '["Manufacturing","Pharmaceutical","Warehousing","Automotive"]'::jsonb, 1),
  ('Industrial Door Installation', 'industrial-door-installation', 'On-site anchor grouting, laser plumb alignment, hardware calibration, and operational handover by trained industrial installation crews.', 'Proper alignment determines the longevity of heavy-duty doors. Our site teams handle structural frame anchoring, concrete/mortar grouting, acoustic/cleanroom seal calibration, and automated operator commissioning.', 'HardHat', '/images/project-facility-corridor.png', '["Laser-leveled frame erection and chemical/expansion anchor fixing","Drop-seal, closer tension, and panic hardware calibration","Site handover checklist and operational demonstration"]'::jsonb, '[{"stepNumber":1,"title":"Site Aperture Survey","description":"Confirm lintel levels, floor finish datum, and electrical conduits."},{"stepNumber":2,"title":"Frame Installation & Grouting","description":"Secure frame plumb and square before leaf hanging."},{"stepNumber":3,"title":"Commissioning & Sign-off","description":"Test latching, interlock logic, and clearance gaps."}]'::jsonb, '["Construction","Engineering","Healthcare","Commercial Facilities"]'::jsonb, 2),
  ('Door Maintenance', 'door-maintenance', 'Scheduled preventive maintenance programs covering hinge lubrication, seal integrity, closer adjustment, and motor diagnostics.', 'High-cycle industrial doors require periodic preventive checks to avoid unplanned plant downtime or compliance lapses. We offer annual maintenance contracts (AMC) and scheduled inspection visits.', 'ClipboardCheck', '/images/door-heavy-duty.png', '["Hinge, pivot, and overhead track bearing inspection","Perimeter gasket and intumescent/acoustic seal replacement","Door closer, panic bar, and automation safety beam calibration"]'::jsonb, '[{"stepNumber":1,"title":"Multi-Point Audit","description":"Inspect structural frame welds, leaf alignment, and wear items."},{"stepNumber":2,"title":"Calibration & Lubrication","description":"Re-tension closers, torque hinges, and clean tracks."},{"stepNumber":3,"title":"Service Report","description":"Document condition status and spare recommendations."}]'::jsonb, '["Food Processing","Pharmaceutical","Warehousing","Manufacturing"]'::jsonb, 3),
  ('Repair & Replacement', 'repair-and-replacement', 'Rapid structural repair, forklift-impact leaf replacement, hardware retrofitting, and upgrade of aging facility doorsets.', 'Minimize plant disruption when warehouse or factory doors sustain impact damage or hardware wear. We supply replacement door leaves matched to existing frames and restore seal performance.', 'Wrench', '/images/door-sliding-auto.png', '["Damaged leaf, glass lite, and perimeter seal replacement","Panic hardware and heavy-duty closer retrofits","Motorized drive & safety sensor upgrades"]'::jsonb, '[{"stepNumber":1,"title":"Damage Assessment","description":"Measure existing frame condition and salvageable hardware."},{"stepNumber":2,"title":"Fast-Track Fabrication","description":"Build exact-match replacement leaves or spare assemblies."},{"stepNumber":3,"title":"Quick Turnaround Swap","description":"Install during scheduled plant shutdown windows."}]'::jsonb, '["Warehousing","Automotive","Manufacturing"]'::jsonb, 4),
  ('Technical Consultation', 'technical-consultation', 'Engineering guidance on door schedules, acoustic attenuation targets, cleanroom airlock layouts, and hardware ironmongery selection.', 'Work directly with our technical engineers during architectural design or plant expansion phases to optimize opening sizes, traffic ergonomics, fire-zone partitioning, and lifecycle cost.', 'Compass', '/images/hero-cleanroom-doors.png', '["Complete building door schedule review and optimization","Ironmongery & access-control compatibility matrices","Wall-interface section details for cleanrooms and masonry bays"]'::jsonb, '[{"stepNumber":1,"title":"Blueprint Review","description":"Analyze architectural plans and workflow traffic."},{"stepNumber":2,"title":"Spec Engineering","description":"Recommend door series, gauges, and seal configurations."},{"stepNumber":3,"title":"BOQ Preparation","description":"Deliver itemized technical bill of quantities."}]'::jsonb, '["Engineering","Construction","Pharmaceutical","Healthcare"]'::jsonb, 5),
  ('Customized Engineering Solutions', 'customized-engineering-solutions', 'Special non-standard geometries, blast/pressure reinforcement, radiation shielding prep, and interlocking cleanroom airlock packages.', 'For openings that defy off-the-shelf catalogues, SP INDUSTRIES develops tailored mechanical doorsets—including split Dutch doors, overhead crane-clearance headers, and PLC-integrated multi-door interlock systems.', 'Cpu', '/images/door-security-special.png', '["Bespoke structural frame and reinforcement engineering","Custom stainless steel and chemical-resistant coatings","PLC interlock wiring and indicator assemblies"]'::jsonb, '[{"stepNumber":1,"title":"Challenge Brief","description":"Capture pressure, thermal, acoustic, or spatial constraints."},{"stepNumber":2,"title":"3D / CAD Prototyping","description":"Design custom hinge loads and framing anchorages."},{"stepNumber":3,"title":"Fabrication & Testing","description":"Validate fit and operation prior to dispatch."}]'::jsonb, '["Engineering","Pharmaceutical","Automotive","Manufacturing"]'::jsonb, 6),
  ('After-Sales Support', 'after-sales-support', 'Dedicated spare-parts availability, technical helpline, hardware warranty coordination, and responsive field service support.', 'Our commitment continues long after installation handover. SP INDUSTRIES stocks critical replacement gaskets, cam handles, closers, panic bars, and sliding rollers to keep your industrial operations moving safely.', 'Headphones', '/images/door-acoustic.png', '["Genuine OEM spare hardware and perimeter seals inventory","Remote troubleshooting and field technician dispatch","Lifecycle upgrade pathways as facility requirements evolve"]'::jsonb, '[{"stepNumber":1,"title":"Ticket & SKU Lookup","description":"Identify exact door build via project reference."},{"stepNumber":2,"title":"Spare Dispatch / Visit","description":"Ship verified hardware or schedule site engineer."},{"stepNumber":3,"title":"Follow-Up Verification","description":"Confirm full operational restoration."}]'::jsonb, '["All Industrial & Commercial Sectors"]'::jsonb, 7)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.projects (title, slug, sector, location, completion_year, door_types_used, scope_summary, description, images, client_label, is_demonstration, is_featured, display_order) VALUES
  ('Demonstration Showcase: Multi-Bay Heavy Manufacturing Access Corridor', 'demo-multi-bay-heavy-manufacturing-corridor', 'Manufacturing', 'Demonstration Layout — Industrial Plant Model', 'Demonstration Showcase', '["SP-HD900 Heavy-Duty Double Doors","SP-SL800 Horizontal Sliding Door"]'::jsonb, 'Illustrative facility layout demonstrating integrated heavy-duty personnel doorsets and wide-span forklift sliding portals along an industrial production bay.', 'This demonstration showcase illustrates how SP INDUSTRIES coordinates heavy-duty double leaf personnel exits alongside motorized overhead-track warehouse sliding bays.', '["/images/project-facility-corridor.png","/images/hero-heavy-doors.png"]'::jsonb, 'Demonstration Capability Showcase (Non-Client Placeholder)', true, true, 1),
  ('Demonstration Showcase: Pharmaceutical Cleanroom Airlock Suite', 'demo-pharmaceutical-cleanroom-airlock-suite', 'Pharmaceutical', 'Demonstration Layout — Cleanroom Zone Model', 'Demonstration Showcase', '["SP-CR300 Flush Cleanroom Doors","SP-AT600 Interlocked Access Doors"]'::jsonb, 'Illustrative cleanroom corridor presentation featuring flush double-glazed doorsets integrated with modular cleanroom wall panels and dual-door interlock indicators.', 'Demonstrates flush hygienic doorway integration, cleanroom vision glazing, concealed drop-bottom seals, and electromagnetic airlock interlock logic.', '["/images/hero-cleanroom-doors.png","/images/door-cleanroom.png"]'::jsonb, 'Demonstration Capability Showcase (Non-Client Placeholder)', true, true, 2),
  ('Demonstration Showcase: Acoustic & Fire-Compartment Utility Plant', 'demo-acoustic-fire-utility-plant', 'Engineering', 'Demonstration Layout — Utility & Generator Block', 'Demonstration Showcase', '["SP-AC48 Acoustic Doors","SP-FR120 Fire-Rated Exit Doors"]'::jsonb, 'Representative engineering installation demonstrating sound-attenuating doorsets for mechanical rooms paired with panic-bar egress doors.', 'Illustrates acoustic compression sealing around high-noise machinery zones alongside clearly marked emergency fire egress corridors.', '["/images/door-acoustic.png","/images/door-fire-rated.png"]'::jsonb, 'Demonstration Capability Showcase (Non-Client Placeholder)', true, true, 3),
  ('Demonstration Showcase: CNC Door Fabrication & Quality Assembly Line', 'demo-cnc-fabrication-quality-assembly', 'Manufacturing', 'SP INDUSTRIES Production Floor Capability', 'Capabilities Showcase', '["SP-ST450 Steel Doors","SP-CS950 Custom Oversized Doors"]'::jsonb, 'Overview of sheet-metal forming, internal channel reinforcement, surface finishing, and hardware pre-fit inspection workflows.', 'Showcases the fabrication precision behind SP INDUSTRIES heavy doorsets prior to dispatch.', '["/images/hero-manufacturing-plant.png","/images/door-steel-commercial.png"]'::jsonb, 'Capability Demonstration Gallery', true, false, 4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.testimonials (author_name, role, company_label, sector, rating, quote, is_verified, is_sample_template, is_featured, display_order)
SELECT v.author_name, v.role, v.company_label, v.sector, v.rating, v.quote, v.is_verified, v.is_sample_template, v.is_featured, v.display_order
FROM (VALUES
  ('Plant Engineering Lead (Sample Slot)', 'Maintenance & Facilities Head — Sample Placeholder', 'Industrial Manufacturing Facility', 'Manufacturing', 5, 'Illustrative testimonial placeholder: Verified client feedback published upon project handover and client authorization.', false, true, true, 1),
  ('Project Consultant (Sample Slot)', 'Cleanroom MEP Coordinator — Sample Placeholder', 'Pharmaceutical Facility Project', 'Pharmaceutical', 5, 'Illustrative testimonial placeholder: Genuine authorized client reviews appear here once verified.', false, true, true, 2)
) AS v(author_name, role, company_label, sector, rating, quote, is_verified, is_sample_template, is_featured, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.testimonials LIMIT 1);

INSERT INTO public.promotions (title, subtitle, badge_text, description, offer_code, cta_text, cta_link, banner_image, placement, linked_product_id, accent_theme, priority, is_active)
SELECT
  v.title, v.subtitle, v.badge_text, v.description, v.offer_code, v.cta_text, v.cta_link, v.banner_image, v.placement,
  (SELECT id FROM public.products WHERE slug = v.linked_slug LIMIT 1),
  v.accent_theme, v.priority, true
FROM (VALUES
  ('ENGINEERING STRONGER SPACES WITH SP INDUSTRIES', 'Premium Heavy-Duty Doors. Reliable Industrial Solutions. Built for Strength, Safety and Performance.', 'HEAVY-DUTY STEEL DOORSETS', 'Precision-engineered heavy steel, fire-rated, cleanroom, acoustic, and motorized sliding doors manufactured to match demanding industrial environments.', '', 'Explore Our Products', '/products', '/images/hero-heavy-doors.png', 'hero_slide', 'sp-hd900-heavy-duty-reinforced-double-door', 'navy', 10),
  ('CLEANROOM & PHARMA AIRTIGHT ACCESS SYSTEMS', 'Flush double-glazed hygienic doorsets engineered for modular cleanrooms, laboratories, and healthcare corridors.', 'CLEANROOM SOLUTIONS', 'Zero-ledge flush vision glazing, drop-bottom air seals, and PLC interlock compatibility for contamination-controlled zones.', '', 'View Cleanroom Doors', '/products?category=cleanroom-doors', '/images/hero-cleanroom-doors.png', 'hero_slide', 'sp-cr300-modular-cleanroom-steel-door', 'steel', 9),
  ('CUSTOM CNC FABRICATION & TURNKEY DOOR INSTALLATION', 'From site opening surveys and GA drawings to precision powder-coated steel assembly and scheduled maintenance.', 'MANUFACTURING EXCELLENCE', 'Built-to-order heavy doorsets supported by engineering consultation, site anchoring, and responsive after-sales service.', '', 'Request a Free Quote', '/contact?tab=quote', '/images/hero-manufacturing-plant.png', 'hero_slide', '', 'navy', 8),
  ('Bulk Plant & Project Procurement Campaign — Priority Production Slots Available', 'Download our Engineering Product Catalogue PDF or request a custom BOQ quotation.', 'CAMPAIGN', '', 'SP-PLANT-BOQ', 'Request Project Quote', '/contact?tab=quote', '/images/hero-manufacturing-plant.png', 'top_strip', '', 'amber', 10),
  ('PRODUCT OF THE MONTH: SP-HD900 Heavy-Duty Reinforced Double Door', 'Engineered for heavy forklift traffic, extreme daily cycles, and robust plant security.', 'PRODUCT OF THE MONTH', 'Featuring 55–65 mm heavy-gauge galvanized steel leaf construction, internal Z-channel stiffeners, stainless ball-bearing hinges, and panic egress compatibility.', 'HD900-FEATURED', 'Inspect Full Specifications', '/products/sp-hd900-heavy-duty-reinforced-double-door', '/images/door-heavy-duty.png', 'product_spotlight', 'sp-hd900-heavy-duty-reinforced-double-door', 'navy', 10),
  ('NEW SERIES ANNOUNCEMENT: SP-AC48 Acoustic & SP-CR300 Cleanroom Doors', 'Expanded manufacturing capacity for high-STC acoustic barriers and flush cleanroom airlock packages.', 'NEW PRODUCT RELEASE', 'Custom-engineered acoustic compression gaskets and modular cleanroom flush frames ready for rapid BOQ estimation and site dispatch.', 'NEW-2026-SERIES', 'Explore New Releases', '/products/sp-ac48-acoustic-soundproof-steel-door', '/images/door-acoustic.png', 'new_arrival', 'sp-ac48-acoustic-soundproof-steel-door', 'steel', 9),
  ('Turnkey Factory Retrofit & Multi-Door Package Promotion', 'Upgrading 5+ facility openings? Schedule a complimentary technical site door audit and consolidated quotation.', 'SPECIAL OFFER BANNER', 'Consolidated fabrication scheduling for plant expansions, warehouse retrofits, and fire-compartment upgrades with optional AMC coverage.', 'RETROFIT-AUDIT', 'Book Technical Consultation', '/contact?tab=quote', '/images/project-facility-corridor.png', 'promo_section', '', 'amber', 9)
) AS v(title, subtitle, badge_text, description, offer_code, cta_text, cta_link, banner_image, placement, linked_slug, accent_theme, priority)
WHERE NOT EXISTS (SELECT 1 FROM public.promotions LIMIT 1);

INSERT INTO public.company_settings (
  singleton_key, company_name, tagline, hero_headline, hero_subheadline,
  about_summary, mission, vision, history_summary, quality_commitment, safety_commitment,
  address, city, state, country, postal_code, phone, secondary_phone, whatsapp_number, email, sales_email, business_hours,
  map_embed_url, google_maps_link, social_links, analytics, seo_defaults,
  team_members, manufacturing_capabilities, why_choose_us
) VALUES (
  'primary',
  'SP INDUSTRIES',
  'Heavy Doors Manufacturing & Industrial Solutions',
  'ENGINEERING STRONGER SPACES WITH SP INDUSTRIES',
  'Premium Heavy-Duty Doors. Reliable Industrial Solutions. Built for Strength, Safety and Performance.',
  'SP INDUSTRIES is a specialized industrial manufacturer focused on heavy-duty steel doors, fire-rated doorsets, cleanroom access portals, acoustic barriers, and custom-engineered industrial door systems. Every doorset is fabricated for structural reliability, clean integration, and long-term operational safety.',
  'To engineer and deliver durable, high-precision heavy industrial door systems that safeguard people, processes, and critical industrial assets across every facility we serve.',
  'To stand as a trusted engineering partner for industrial architects, plant builders, and facility operators seeking dependable, made-to-spec door solutions.',
  'Founded around precision sheet-metal engineering and heavy structural fabrication, SP INDUSTRIES combines disciplined shop-floor manufacturing with site-ready installation and lifecycle maintenance support.',
  'Every doorset passes raw material gauge inspection, weld integrity checks, dimensional squareness verification, coating thickness measurement, and hardware actuation testing prior to dispatch.',
  'From pinch-safe vision panels and panic egress mechanisms to safety-edge automated drives, we engineer industrial access solutions that prioritize operator safety and plant compliance.',
  'Plot No. [Editable Placeholder], Industrial Estate Phase II',
  'Industrial Hub (Editable)',
  'Maharashtra (Editable)',
  'India',
  '400000',
  '+91-000-000-0000 (Placeholder)',
  '+91-000-000-0001 (Placeholder)',
  '910000000000',
  'info@spindustries-example.com',
  'sales@spindustries-example.com',
  'Monday - Saturday: 09:00 AM - 06:30 PM (Editable)',
  'https://www.openstreetmap.org/export/embed.html?bbox=72.80%2C19.05%2C72.95%2C19.15&layer=mapnik',
  'https://maps.google.com/?q=Industrial+Estate',
  '{"linkedin":"https://www.linkedin.com","facebook":"https://www.facebook.com","instagram":"https://www.instagram.com","youtube":"https://www.youtube.com"}'::jsonb,
  '{"googleAnalyticsId":"","googleSearchConsoleMeta":"","metaPixelId":""}'::jsonb,
  '{"title":"SP INDUSTRIES | Heavy-Duty Industrial Doors & Engineering Solutions","description":"SP INDUSTRIES manufactures heavy-duty industrial doors, steel doors, fire-rated doors, cleanroom doors, acoustic doors, and custom automated industrial access systems.","keywords":"heavy duty industrial doors, industrial steel doors, fire rated doors, cleanroom doors, acoustic doors, sliding industrial doors, SP INDUSTRIES"}'::jsonb,
  '[{"name":"Engineering Director [Editable]","role":"Head of Design & Door Engineering","department":"Engineering & CAD","bio":"Leads structural door engineering, custom aperture framing, and hardware compliance architecture.","isPlaceholder":true},{"name":"Manufacturing Head [Editable]","role":"Plant Operations & Fabrication Manager","department":"Production & Quality","bio":"Oversees CNC sheet-metal processing, precision welding lines, powder-coating quality, and dispatch schedules.","isPlaceholder":true},{"name":"Projects & Service Lead [Editable]","role":"Site Installation & After-Sales Manager","department":"Field Services","bio":"Coordinates on-site erection crews, cleanroom interlock commissioning, and preventive maintenance contracts.","isPlaceholder":true}]'::jsonb,
  '[{"title":"CNC Laser Cutting & Press-Brake Forming","description":"High-accuracy sheet metal processing for crisp rebates, lock pockets, and structural frame profiles.","specHighlight":"Tight Dimensional Tolerance"},{"title":"Reinforced Core Bonding & TIG Welding","description":"Internal Z-channel stiffening, mineral wool / PUF / honeycomb infusion, and smooth continuous seam welds.","specHighlight":"Heavy-Duty Structural Rigidity"},{"title":"Multi-Stage Surface Pre-Treatment & Powder Coating","description":"Degreasing, phosphating, epoxy primer, and architectural RAL powder coat curing for corrosion resilience.","specHighlight":"Industrial Corrosion Protection"},{"title":"Pre-Dispatch Hardware Fitment & Inspection","description":"Shop-floor dry hanging, hinge torque checks, closer calibration, and automated drive functional validation.","specHighlight":"Site-Ready Handover"}]'::jsonb,
  '[{"title":"Heavy-Duty Engineering First","description":"Reinforced thick-gauge steel builds engineered for continuous industrial duty cycles rather than light residential frames.","badge":"Structural Strength"},{"title":"Custom Dimensions & Rapid Engineering","description":"Tailored aperture sizing, wall-frame interfaces, vision lites, and hardware configurations built to your blueprints.","badge":"Made-to-Order"},{"title":"End-to-End Turnkey Execution","description":"Single-source accountability from CAD GA drawing sign-off and fabrication to on-site installation and AMC maintenance.","badge":"Full Lifecycle"},{"title":"Transparent Technical Documentation","description":"Clear differentiation between standard illustrative specs and project-verified test certifications & GA approvals.","badge":"Engineering Integrity"}]'::jsonb
)
ON CONFLICT (singleton_key) DO NOTHING;
