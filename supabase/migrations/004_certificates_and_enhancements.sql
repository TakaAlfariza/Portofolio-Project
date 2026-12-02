-- ALFARIZA Interactive Portfolio & CMS Platform
-- Migration 004: Certificates table, Experience types & role points, Project gallery slider

-- 1. Enhance work_experiences (Work vs Organization + bullet-point role details)
ALTER TABLE public.work_experiences
    ADD COLUMN IF NOT EXISTS experience_type VARCHAR(30) NOT NULL DEFAULT 'work';

ALTER TABLE public.work_experiences
    ADD COLUMN IF NOT EXISTS role_points_id TEXT[] NOT NULL DEFAULT '{}';

ALTER TABLE public.work_experiences
    ADD COLUMN IF NOT EXISTS role_points_en TEXT[] NOT NULL DEFAULT '{}';

-- 2. Enhance projects (Highlight gallery images for detail modal slider)
ALTER TABLE public.projects
    ADD COLUMN IF NOT EXISTS gallery_images TEXT[] NOT NULL DEFAULT '{}';

-- 3. Certificates table
CREATE TABLE IF NOT EXISTS public.certificates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title VARCHAR(180) NOT NULL,
    issuer VARCHAR(150) NOT NULL,
    issue_year VARCHAR(30) NOT NULL,
    expiry_year VARCHAR(30) NOT NULL DEFAULT '',
    score VARCHAR(50) NOT NULL DEFAULT '',
    image_path TEXT NOT NULL DEFAULT '',
    show_image BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_certificates_updated_at ON public.certificates;
CREATE TRIGGER trg_certificates_updated_at
    BEFORE UPDATE ON public.certificates
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read certificates" ON public.certificates;
CREATE POLICY "Public read certificates"
    ON public.certificates FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin manage certificates" ON public.certificates;
CREATE POLICY "Admin manage certificates"
    ON public.certificates FOR ALL USING (auth.uid() = profile_id);

GRANT SELECT ON public.certificates TO anon, authenticated;
GRANT ALL ON public.certificates TO authenticated, service_role;
