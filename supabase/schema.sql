-- ====================================================================
-- Shoot & Sell - Supabase Database Schema
-- Run this script in the Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql)
-- ====================================================================

-- 1. Create Listings Table
CREATE TABLE IF NOT EXISTS public.listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    sale_type TEXT NOT NULL CHECK (sale_type IN ('fixed', 'auction')),
    starting_bid NUMERIC(10, 2),
    current_bid NUMERIC(10, 2),
    highest_bidder TEXT,
    bid_count INTEGER DEFAULT 0,
    auction_end_time TIMESTAMPTZ,
    image_url TEXT NOT NULL,
    seller_id TEXT NOT NULL DEFAULT 'user_anonymous',
    seller_name TEXT NOT NULL DEFAULT 'Member',
    seller_avatar TEXT,
    category TEXT DEFAULT 'Other',
    condition TEXT DEFAULT 'Good',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'sold', 'ended')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Bids Table for Auction listings
CREATE TABLE IF NOT EXISTS public.bids (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID REFERENCES public.listings(id) ON DELETE CASCADE,
    bidder_id TEXT NOT NULL,
    bidder_name TEXT NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Indexes for fast search and filtering
CREATE INDEX IF NOT EXISTS idx_listings_status ON public.listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_sale_type ON public.listings(sale_type);
CREATE INDEX IF NOT EXISTS idx_listings_created_at ON public.listings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bids_listing_id ON public.bids(listing_id);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bids ENABLE ROW LEVEL SECURITY;

-- 5. Row Level Security policies
DROP POLICY IF EXISTS "Allow public read access on listings" ON public.listings;
DROP POLICY IF EXISTS "Allow public insert on listings" ON public.listings;
DROP POLICY IF EXISTS "Allow public update on listings" ON public.listings;
DROP POLICY IF EXISTS "Allow public delete on listings" ON public.listings;
DROP POLICY IF EXISTS "Allow authenticated insert on listings" ON public.listings;
DROP POLICY IF EXISTS "Allow authenticated update on listings" ON public.listings;
DROP POLICY IF EXISTS "Allow owner delete on listings" ON public.listings;

CREATE POLICY "Allow public read access on listings"
ON public.listings FOR SELECT USING (true);

CREATE POLICY "Allow authenticated insert on listings"
ON public.listings FOR INSERT TO authenticated
WITH CHECK (seller_id = (auth.uid())::text);

CREATE POLICY "Allow authenticated update on listings"
ON public.listings FOR UPDATE TO authenticated
USING (true) WITH CHECK (true);

CREATE POLICY "Allow owner delete on listings"
ON public.listings FOR DELETE TO authenticated
USING (seller_id = (auth.uid())::text);

DROP POLICY IF EXISTS "Allow public read access on bids" ON public.bids;
DROP POLICY IF EXISTS "Allow public insert on bids" ON public.bids;
DROP POLICY IF EXISTS "Allow authenticated insert on bids" ON public.bids;

CREATE POLICY "Allow public read access on bids"
ON public.bids FOR SELECT USING (true);

CREATE POLICY "Allow authenticated insert on bids"
ON public.bids FOR INSERT TO authenticated
WITH CHECK (bidder_id = (auth.uid())::text);

-- 6. Create public listing image bucket and storage policies
INSERT INTO storage.buckets (id, name, public)
VALUES ('listing-images', 'listing-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read listing images" ON storage.objects;
CREATE POLICY "Public read listing images"
ON storage.objects FOR SELECT USING (bucket_id = 'listing-images');

DROP POLICY IF EXISTS "Authenticated users upload listing images" ON storage.objects;
CREATE POLICY "Authenticated users upload listing images"
ON storage.objects FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'listing-images'
    AND (storage.foldername(name))[1] = (auth.uid())::text
);

DROP POLICY IF EXISTS "Owners update listing images" ON storage.objects;
CREATE POLICY "Owners update listing images"
ON storage.objects FOR UPDATE TO authenticated USING (
    bucket_id = 'listing-images'
    AND (storage.foldername(name))[1] = (auth.uid())::text
);

DROP POLICY IF EXISTS "Owners delete listing images" ON storage.objects;
CREATE POLICY "Owners delete listing images"
ON storage.objects FOR DELETE TO authenticated USING (
    bucket_id = 'listing-images'
    AND (storage.foldername(name))[1] = (auth.uid())::text
);

-- 7. Seed with initial sample listings
INSERT INTO public.listings (title, description, price, sale_type, starting_bid, current_bid, highest_bidder, bid_count, auction_end_time, image_url, seller_name, category, condition)
VALUES 
(
    'Vintage Leica M3 Rangefinder Camera', 
    'Iconic 35mm rangefinder camera in mint working condition with original 50mm f/2 Summicron lens. Collector grade.',
    1250.00,
    'auction',
    1000.00,
    1250.00,
    'Alex Carter',
    6,
    NOW() + INTERVAL '2 days',
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
    'Marcus Thorne',
    'Electronics',
    'Like New'
),
(
    'Sony PlayStation 5 Digital Edition + 2 Controllers',
    'Barely used PS5 Digital edition with two DualSense controllers, charging dock, and high-speed HDMI cable.',
    380.00,
    'fixed',
    NULL,
    NULL,
    NULL,
    0,
    NULL,
    'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=800&q=80',
    'Sarah Jenkins',
    'Electronics',
    'Like New'
),
(
    'Rolex Submariner Date 41mm Ceramic Bezel',
    'Authentic 2022 model, comes with complete box, papers, warranty card, and all original links. Verification welcome.',
    9800.00,
    'auction',
    8500.00,
    9800.00,
    'David Miller',
    14,
    NOW() + INTERVAL '18 hours',
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
    'Luxury Watch Co.',
    'Fashion & Apparel',
    'New'
),
(
    'Apple MacBook Pro 14" M3 Pro 18GB/512GB Space Black',
    'Pristine condition MacBook Pro 14 inch, battery health 100%, includes original 70W MagSafe 3 charger.',
    1650.00,
    'fixed',
    NULL,
    NULL,
    NULL,
    0,
    NULL,
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
    'TechUpgrade HQ',
    'Electronics',
    'Like New'
),
(
    'Nike Air Jordan 1 Retro High Chicago 1985 Re-issue (Size 10.5)',
    'Deadstock condition with original box, extra laces, and purchase receipt. Never worn outside.',
    420.00,
    'auction',
    300.00,
    420.00,
    'Jordan Fanatic',
    9,
    NOW() + INTERVAL '3 days',
    'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80',
    'Sneaker Vault',
    'Fashion & Apparel',
    'New'
),
(
    'Mid-Century Modern Eames Style Lounge Chair & Ottoman',
    'High quality walnut veneer with genuine top-grain black Italian leather. Beautiful accent chair for any modern home.',
    650.00,
    'fixed',
    NULL,
    NULL,
    NULL,
    0,
    NULL,
    'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=800&q=80',
    'Urban Living Studio',
    'Home & Garden',
    'Good'
);

