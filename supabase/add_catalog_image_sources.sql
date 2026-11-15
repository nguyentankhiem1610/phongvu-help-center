-- Add source-page links so externally hosted catalog images can be credited.
ALTER TABLE public.popular_laptops
  ADD COLUMN IF NOT EXISTS image_source_url text;

ALTER TABLE public.components
  ADD COLUMN IF NOT EXISTS image_source_url text;
