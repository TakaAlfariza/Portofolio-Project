-- Grant schema & table privileges to Supabase API roles (anon, authenticated, service_role)
-- Run this in Supabase SQL Editor if you encounter: "permission denied for table profiles"

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT ON
    public.profiles,
    public.about_role_highlights,
    public.skill_categories,
    public.skills,
    public.work_experiences,
    public.projects
TO anon, authenticated;

GRANT INSERT ON public.contact_messages TO anon, authenticated;

GRANT ALL ON
    public.profiles,
    public.about_role_highlights,
    public.skill_categories,
    public.skills,
    public.work_experiences,
    public.projects,
    public.contact_messages
TO authenticated, service_role;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
