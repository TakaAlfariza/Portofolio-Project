-- ALFARIZA Interactive Portfolio & CMS Platform
-- Supabase PostgreSQL Initial Schema & RLS Migration

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES (Central Hub, 1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL DEFAULT 'Guruh Fillah Alfariza',
    hero_brand_name VARCHAR(50) NOT NULL DEFAULT 'ALFARIZA',
    role_badge_options TEXT[] NOT NULL DEFAULT ARRAY['Web Dev', 'IT Support', 'Data Analyst', 'Quality Assurance'],
    active_role_badges TEXT[] NOT NULL DEFAULT ARRAY['Web Dev', 'IT Support'],
    marquee_roles TEXT[] NOT NULL DEFAULT ARRAY['Web Developer', 'IT Support', 'Data Analyst', 'Quality Assurance'],
    about_bio_id TEXT NOT NULL,
    about_bio_en TEXT NOT NULL,
    casual_photo_path TEXT,
    formal_photo_path TEXT,
    cv_file_path TEXT,
    cv_file_name VARCHAR(255) DEFAULT 'Guruh-Fillah-Alfariza-CV.pdf',
    is_available_for_work BOOLEAN NOT NULL DEFAULT TRUE,
    available_label_id VARCHAR(100) NOT NULL DEFAULT 'Available for Work',
    available_label_en VARCHAR(100) NOT NULL DEFAULT 'Available for Work',
    email VARCHAR(150) NOT NULL,
    github_url VARCHAR(255),
    linkedin_url VARCHAR(255),
    instagram_url VARCHAR(255),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. ABOUT ROLE HIGHLIGHTS (1:N from profiles)
CREATE TABLE IF NOT EXISTS public.about_role_highlights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role_title VARCHAR(100) NOT NULL,
    icon_name VARCHAR(50) NOT NULL DEFAULT 'code-2',
    tech_tags TEXT[] NOT NULL DEFAULT '{}',
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. SKILL CATEGORIES (1:N from profiles)
CREATE TABLE IF NOT EXISTS public.skill_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    category_name_id VARCHAR(100) NOT NULL,
    category_name_en VARCHAR(100) NOT NULL,
    icon_name VARCHAR(50) NOT NULL DEFAULT 'layers',
    accent_color VARCHAR(30) NOT NULL DEFAULT 'emerald',
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. SKILLS (1:N from skill_categories)
CREATE TABLE IF NOT EXISTS public.skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES public.skill_categories(id) ON DELETE CASCADE,
    skill_name VARCHAR(100) NOT NULL,
    display_order INT NOT NULL DEFAULT 0
);

-- 5. WORK EXPERIENCES (1:N from profiles)
CREATE TABLE IF NOT EXISTS public.work_experiences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    experience_type VARCHAR(30) NOT NULL DEFAULT 'work',
    position_title VARCHAR(150) NOT NULL,
    company_name VARCHAR(150) NOT NULL,
    period_label_id VARCHAR(100) NOT NULL,
    period_label_en VARCHAR(100) NOT NULL,
    description_id TEXT NOT NULL,
    description_en TEXT NOT NULL,
    role_points_id TEXT[] NOT NULL DEFAULT '{}',
    role_points_en TEXT[] NOT NULL DEFAULT '{}',
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. PROJECTS (1:N from profiles)
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    category_tag VARCHAR(80) NOT NULL,
    title VARCHAR(150) NOT NULL,
    cover_image_path TEXT NOT NULL,
    gallery_images TEXT[] NOT NULL DEFAULT '{}',
    description_id TEXT NOT NULL,
    description_en TEXT NOT NULL,
    tech_stack TEXT[] NOT NULL DEFAULT '{}',
    live_demo_url VARCHAR(255),
    repo_url VARCHAR(255),
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. CERTIFICATES (1:N from profiles)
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

-- 7. CONTACT MESSAGES (1:N from profiles)
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    sender_name VARCHAR(150) NOT NULL,
    sender_email VARCHAR(150) NOT NULL,
    message_body TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
    BEFORE UPDATE ON public.projects
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_certificates_updated_at ON public.certificates;
CREATE TRIGGER trg_certificates_updated_at
    BEFORE UPDATE ON public.certificates
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.about_role_highlights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Public Read Access
CREATE POLICY "Public read profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Public read role highlights" ON public.about_role_highlights FOR SELECT USING (true);
CREATE POLICY "Public read skill categories" ON public.skill_categories FOR SELECT USING (true);
CREATE POLICY "Public read skills" ON public.skills FOR SELECT USING (true);
CREATE POLICY "Public read experiences" ON public.work_experiences FOR SELECT USING (true);
CREATE POLICY "Public read published projects" ON public.projects FOR SELECT USING (is_published = true);
CREATE POLICY "Public read certificates" ON public.certificates FOR SELECT USING (true);

-- Public Insert for Contact Messages
CREATE POLICY "Public insert contact messages" ON public.contact_messages FOR INSERT WITH CHECK (true);

-- Admin Full Access (Authenticated Owner)
CREATE POLICY "Admin manage profiles" ON public.profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Admin manage role highlights" ON public.about_role_highlights FOR ALL USING (auth.uid() = profile_id);
CREATE POLICY "Admin manage skill categories" ON public.skill_categories FOR ALL USING (auth.uid() = profile_id);
CREATE POLICY "Admin manage skills" ON public.skills FOR ALL USING (
    EXISTS (SELECT 1 FROM public.skill_categories sc WHERE sc.id = category_id AND sc.profile_id = auth.uid())
);
CREATE POLICY "Admin manage experiences" ON public.work_experiences FOR ALL USING (auth.uid() = profile_id);
CREATE POLICY "Admin manage projects" ON public.projects FOR ALL USING (auth.uid() = profile_id);
CREATE POLICY "Admin manage certificates" ON public.certificates FOR ALL USING (auth.uid() = profile_id);
CREATE POLICY "Admin manage messages" ON public.contact_messages FOR ALL USING (auth.uid() = profile_id);

-- Storage bucket for portfolio assets (public read)
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-assets', 'portfolio-assets', true)
ON CONFLICT (id) DO UPDATE SET public = true;

CREATE POLICY "Public read portfolio assets"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'portfolio-assets');

CREATE POLICY "Authenticated upload portfolio assets"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'portfolio-assets' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated update portfolio assets"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'portfolio-assets' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated delete portfolio assets"
    ON storage.objects FOR DELETE
    USING (bucket_id = 'portfolio-assets' AND auth.role() = 'authenticated');

-- Schema & table privileges for Supabase API roles
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT ON
    public.profiles,
    public.about_role_highlights,
    public.skill_categories,
    public.skills,
    public.work_experiences,
    public.projects,
    public.certificates
TO anon, authenticated;

GRANT INSERT ON public.contact_messages TO anon, authenticated;

GRANT ALL ON
    public.profiles,
    public.about_role_highlights,
    public.skill_categories,
    public.skills,
    public.work_experiences,
    public.projects,
    public.certificates,
    public.contact_messages
TO authenticated, service_role;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
