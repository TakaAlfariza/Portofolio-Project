-- Seed template for Supabase SQL Editor
-- Replace <ADMIN_AUTH_USER_UUID> with the UUID of your admin user in Supabase Auth -> Users

DO $$
DECLARE
    v_admin_id UUID := '8fe53267-5ab9-4a2f-9bec-f30931c01595';
    v_cat_fe UUID;
    v_cat_be UUID;
BEGIN
    INSERT INTO public.profiles (
        id,
        full_name,
        hero_brand_name,
        role_badge_options,
        active_role_badges,
        marquee_roles,
        about_bio_id,
        about_bio_en,
        casual_photo_path,
        formal_photo_path,
        cv_file_path,
        cv_file_name,
        is_available_for_work,
        available_label_id,
        available_label_en,
        email,
        github_url,
        linkedin_url,
        instagram_url
    ) VALUES (
        v_admin_id,
        'Guruh Fillah Alfariza',
        'ALFARIZA',
        ARRAY['Web Dev', 'IT Support', 'Data Analyst', 'Quality Assurance'],
        ARRAY['Web Dev', 'IT Support'],
        ARRAY['Web Developer', 'IT Support', 'Data Analyst', 'Quality Assurance'],
        'Saya seorang profesional teknologi multidisiplin dengan pengalaman dalam membangun aplikasi web modern, mengelola infrastruktur IT yang andal, menganalisis data untuk pengambilan keputusan bisnis, serta memastikan kualitas perangkat lunak bebas bug sebelum rilis produksi.',
        'I am a multidisciplinary technology professional experienced in engineering modern web applications, maintaining reliable IT infrastructure, transforming raw datasets into actionable business insights, and ensuring rock-solid software quality prior to production release.',
        '/assets/casual-hero.jpg',
        '/assets/formal-about.svg',
        '/assets/Guruh-Fillah-Alfariza-CV.pdf',
        'Guruh-Fillah-Alfariza-CV.pdf',
        TRUE,
        'Available for Work',
        'Available for Work',
        'guruh.alfariza@gmail.com',
        'https://github.com/alfariza-dev',
        'https://linkedin.com/in/guruh-fillah-alfariza',
        'https://instagram.com/alfariza.dev'
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.about_role_highlights (profile_id, role_title, icon_name, tech_tags, display_order)
    VALUES
        (v_admin_id, 'Web Developer', 'code-2', ARRAY['React.js', 'TypeScript', 'Tailwind CSS', 'Node.js'], 1),
        (v_admin_id, 'IT Support', 'monitor-cog', ARRAY['Windows/Linux', 'Networking', 'Active Directory', 'Helpdesk SLA'], 2),
        (v_admin_id, 'Data Analyst', 'bar-chart-3', ARRAY['SQL', 'Python', 'Power BI', 'Looker Studio'], 3),
        (v_admin_id, 'Quality Assurance', 'shield-check', ARRAY['Playwright', 'Postman', 'Test Plan', 'API Testing'], 4);

    INSERT INTO public.skill_categories (profile_id, category_name_id, category_name_en, icon_name, accent_color, display_order)
    VALUES (v_admin_id, 'Frontend Development', 'Frontend Development', 'laptop', 'emerald', 1)
    RETURNING id INTO v_cat_fe;

    INSERT INTO public.skills (category_id, skill_name, display_order)
    VALUES
        (v_cat_fe, 'React 18+', 1),
        (v_cat_fe, 'TypeScript', 2),
        (v_cat_fe, 'Next.js', 3),
        (v_cat_fe, 'Tailwind CSS', 4),
        (v_cat_fe, 'Framer Motion', 5);

    INSERT INTO public.skill_categories (profile_id, category_name_id, category_name_en, icon_name, accent_color, display_order)
    VALUES (v_admin_id, 'Backend & Database', 'Backend & Database', 'database', 'sky', 2)
    RETURNING id INTO v_cat_be;

    INSERT INTO public.skills (category_id, skill_name, display_order)
    VALUES
        (v_cat_be, 'Node.js & Express', 1),
        (v_cat_be, 'PostgreSQL', 2),
        (v_cat_be, 'Supabase RLS', 3),
        (v_cat_be, 'RESTful API', 4),
        (v_cat_be, 'JWT Auth', 5);
END $$;
