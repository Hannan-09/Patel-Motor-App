-- ==============================================================================
-- PATEL MOTOR APP - SUPABASE DATABASE SCHEMA
-- Instructions:
-- 1. Open your Supabase Dashboard: https://supabase.com/dashboard/project/ogesppumxgxtncupvqjx
-- 2. Go to "SQL Editor" from the left menu.
-- 3. Click "New Query", paste this entire script, and click "Run".
-- ==============================================================================

-- 1. Create Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Products Table
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    packing_weight TEXT NOT NULL,
    raw_weight TEXT NOT NULL,
    gauge TEXT NOT NULL,
    image_base64 TEXT, -- Stores compressed base64 data (e.g. data:image/jpeg;base64,...)
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 4. Create Public Access Policies (Allow all operations for anon/public since no auth is used)
-- Categories Policies
CREATE POLICY "Allow public read categories" ON public.categories
    FOR SELECT TO public USING (true);

CREATE POLICY "Allow public insert categories" ON public.categories
    FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Allow public update categories" ON public.categories
    FOR UPDATE TO public USING (true);

CREATE POLICY "Allow public delete categories" ON public.categories
    FOR DELETE TO public USING (true);

-- Products Policies
CREATE POLICY "Allow public read products" ON public.products
    FOR SELECT TO public USING (true);

CREATE POLICY "Allow public insert products" ON public.products
    FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Allow public update products" ON public.products
    FOR UPDATE TO public USING (true);

CREATE POLICY "Allow public delete products" ON public.products
    FOR DELETE TO public USING (true);

-- 5. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_categories_created_at ON public.categories(created_at DESC);
