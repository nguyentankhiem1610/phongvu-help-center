-- Safe schema update for projects where public.components already exists.
ALTER TABLE public.components
  ADD COLUMN IF NOT EXISTS image_url text;
