-- Incremental migration: add extensible role_badge_options to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS role_badge_options TEXT[] NOT NULL
DEFAULT ARRAY['Web Dev', 'IT Support', 'Data Analyst', 'Quality Assurance'];
