# Product Requirements Document (PRD)
**Project Name:** ALFARIZA Interactive Portfolio & CMS Platform  
**Owner:** Guruh Fillah Alfariza  
**Version:** 1.0  
**Status:** Ready for Development  
**Tech Stack:** React (TypeScript), Tailwind CSS, Node.js (Express + TypeScript), Supabase (PostgreSQL, Auth, Storage)

---

## 1. Executive Summary & Product Vision
### 1.1 Tujuan Produk
Membangun website portofolio personal yang interaktif, modern, dan responsif dengan nuansa **IT / Programmer**, yang dilengkapi dengan **Admin Dashboard (CMS)** terintegrasi. Sistem ini memungkinkan pemilik website (**Guruh Fillah Alfariza**) untuk mengelola seluruh konten dinamis (profil, *role badges*, pengalaman kerja, keahlian teknis, proyek unggulan, unggahan file/gambar langsung, status ketersediaan kerja, serta dukungan dwibahasa **Indonesia / Inggris**) tanpa perlu mengubah kode sumber.

### 1.2 Target Pengguna
1. **Pengunjung Publik (Recruiter, Klien, Rekan Teknis):** Menjelajahi profil, melihat keahlian dan proyek secara interaktif, mengunduh CV, mengganti bahasa tampilan (`ID | EN`), dan menghubungi pemilik melalui form kontak atau media sosial.
2. **Administrator (Guruh Fillah Alfariza):** Mengelola seluruh konten halaman utama, mengunggah foto/gambar/dokumen CV secara langsung (*direct upload*), mengatur status *Available for Work*, serta membaca pesan masuk.

---

## 2. Arsitektur Sistem & Tech Stack
* **Frontend:** React 18+ dengan TypeScript, Vite, Tailwind CSS, Framer Motion (animasi preloader, diagonal marquee, transisi modal), `react-i18next` (lokalisasi ID/EN), dan Lucide React (ikonografi).
* **Backend API:** Node.js dengan Express.js & TypeScript, `multer` (penanganan *multipart file upload*), `sharp` (kompresi gambar otomatis ke format `.webp`), dan Supabase JS Admin SDK.
* **Database & BaaS:** Supabase:
  * **PostgreSQL:** Penyimpanan data relasional dengan kebijakan **Row Level Security (RLS)**.
  * **Supabase Auth:** Autentikasi sesi admin menggunakan JWT.
  * **Supabase Storage:** Bucket publik `portfolio-assets` untuk menyimpan seluruh aset gambar dan dokumen CV PDF.

---

## 3. Spesifikasi Fungsional — Halaman Utama (Public View)

### 3.1 Interactive IT Terminal Preloader
* **Deskripsi:** Layar pembuka (*boot sequence*) bergaya terminal IT (`alfariza@sys-boot:~`) sebelum masuk ke halaman utama.
* **Fitur Utama:**
  * Animasi baris perintah inisialisasi sistem secara bertahap.
  * *Progress bar* dan persentase (`0%` hingga `100%`).
  * Tombol **Skip** di pojok kanan atas untuk melewati animasi secara instan.

### 3.2 Floating Capsule Navbar
* **Tata Letak:** Mengambang di bagian atas tengah layar (*detached from top*, berbentuk kapsul kaca transparan / *glassmorphism*), tanpa tulisan nama brand.
* **Menu Navigasi:** `Home`, `About`, `Skill`, `Experience`, `Project`, `Contact`.
* **Language Switcher (`ID | EN`):** Tombol pemilih bahasa di sisi kanan navbar yang mengubah seluruh label UI statis maupun konten dinamis dari database secara *real-time*.
* **Responsivitas:** Pada mode *smartphone*, menu navigasi dikemas dalam tombol *hamburger* kapsul dengan *dropdown popover* yang rapi.

### 3.3 Hero Section (`#home`)
* **Background Visual:** Latar gelap (`#090d16`) dengan pola *grid* teknis halus dan pendaran cahaya lembut (*emerald/sky*).
* **Tipografi Utama:** Teks raksasa bertuliskan **"ALFARIZA"** yang diposisikan menyerong (*diagonal tilt* `-7deg`) dan hampir memenuhi lebar layar (*viewport*).
* **Foto Profil Kasual:** Foto non-formal ditempatkan di tengah layar menumpuk (*overlapping*) di depan teks "ALFARIZA", diposisikan agak ke atas dengan ukuran proporsional agar teks di belakangnya tetap terbaca jelas.
* **Diagonal Infinite Marquee:** Teks berjalan secara berulang (*looping*) dengan posisi menyerong menampilkan peran: `Web Developer // IT Support // Data Analyst // Quality Assurance`. Animasi berhenti sejenak saat diarahkan kursor (*hover*).

### 3.4 About Me Section (`#about`)
* **Struktur Layout:** Card 2 kolom sejajar pada tampilan *tablet/desktop* (konten di sisi kiri, foto formal di sisi kanan), serta tombol **Download CV** di bagian bawah card.
* **Konten Kolom Kiri:**
  * **Dynamic Role Badge:** Menampilkan kombinasi peran aktif yang dicentang admin melalui *Check Button* (contoh: `Web Dev & IT Support`).
  * **Sub-headline:** `// Get to know me`
  * **Headline:** `Hello, I'm Guruh Fillah Alfariza`
  * **Deskripsi Profil:** Paragraf pengenalan diri yang mendukung bahasa Indonesia (`about_bio_id`) dan bahasa Inggris (`about_bio_en`).
  * **Role & Tech Stack Highlight Boxes (Dinamis):** Daftar kotak keahlian yang dapat ditambah/edit admin, masing-masing menampilkan `[Icon] Nama Role` (contoh: `Web Developer`) dan *tags* teknologi di bawahnya (`[React.js] [Next.js] [Tailwind] [Node.js]`).
* **Konten Kolom Kanan:** Foto formal profil hasil unggahan dari Admin Dashboard.
* **Bagian Bawah Card:** Tombol **Download CV** yang mengunduh file PDF terbaru dari Supabase Storage.

### 3.5 Technical Skills Section (`#skills`)
* **Tata Letak Grid:** **3 kolom per baris** pada layar desktop (`lg:grid-cols-3`), 2 kolom pada tablet, dan 1 kolom pada smartphone.
* **Konten:** Kartu kategori keahlian teknis (contoh: *Frontend Development*, *Backend & Database*, *Data Analyst & QA*, *IT Support & Infra*, *DevOps & Tools*, *System & Analytics*) beserta daftar *badge* keahlian di dalamnya.

### 3.6 Work Experience Section (`#experience`)
* **Tata Letak:** Timeline vertikal kronologis dengan indikator titik aktif.
* **Konten:** Jabatan/posisi, nama perusahaan, periode kerja (ID/EN), dan deskripsi tanggung jawab (ID/EN).

### 3.7 Featured Projects Section (`#projects`)
* **Tata Letak Grid:** **4 kolom per baris** pada layar desktop (`lg:grid-cols-4`), 2 kolom pada tablet, dan 1 kolom pada smartphone.
* **Tampilan Kartu:** Gambar cover proyek, badge kategori, judul proyek, cuplikan deskripsi singkat, dan tombol **"Lihat Detail"**.
* **Interactive Project Detail Modal (Popup):**
  * Muncul saat tombol *"Lihat Detail"* diklik.
  * Menampilkan gambar proyek berukuran besar, kategori, judul proyek, deskripsi lengkap (sesuai bahasa aktif), daftar *Tech Stack* (framework, database, alat bantu), serta tombol aksi **Lihat Web / Live Demo** dan **Source Code (GitHub)**.

### 3.8 Contact Section (`#contact`) & Floating Status Badge
* **Kanal Kontak:** Kartu interaktif untuk **Email** (dengan fitur klik untuk menyalin alamat email), **LinkedIn**, **GitHub**, dan **Instagram**.
* **Form Pesan Langsung:** Input *Nama*, *Email*, dan *Pesan* yang tersimpan ke tabel `contact_messages` di Supabase.
* **Floating "Available for Work" Badge:**
  * Terletak tetap (*fixed*) di pojok kanan bawah layar.
  * Menampilkan titik lampu hijau berkedip (*pulsing green dot*) dan label status.
  * Muncul/sembunyi secara otomatis berdasarkan pengaturan *toggle* di Admin Dashboard, dan mengarahkan pengunjung ke bagian `#contact` saat diklik.

---

## 4. Spesifikasi Fungsional — Admin Dashboard (CMS)

### 4.1 Autentikasi & Keamanan
* Halaman login khusus (`/admin/login`) menggunakan email dan password yang terdaftar di **Supabase Auth**.
* Seluruh rute mutasi API (`POST`, `PUT`, `DELETE`) dilindungi oleh *middleware* verifikasi JWT token admin.

### 4.2 Manajemen Konten & File Upload
1. **Kontrol Status Kerja (*Available for Work*):**
   * *Toggle Switch* untuk mengaktifkan atau menonaktifkan lencana lampu hijau berkedip di halaman utama.
2. **Pengaturan Role Utama (*Check Buttons*):**
   * Daftar kotak centang (*checkbox*) untuk memilih role aktif yang tampil di bagian atas *About Me* (`Web Dev`, `IT Support`, `Data Analyst`, `Quality Assurance`).
3. **Manajemen Media & Dokumen (Direct Upload Only):**
   * Seluruh gambar (foto kasual Hero, foto formal About Me, gambar cover Project) dan dokumen CV PDF **wajib diunggah langsung dari perangkat** (tanpa input URL eksternal).
   * Backend Node.js otomatis mengompres gambar ke format `.webp` sebelum menyimpannya ke Supabase Storage (`portfolio-assets`), serta menghapus file lama ketika file baru diunggah.
4. **CRUD Kotak Role & Icon (*About Me*):**
   * Tambah, edit, dan hapus kotak role dengan pemilih ikon (*Icon Picker*), judul role, dan daftar *tech stack tags*.
5. **CRUD Technical Skills:**
   * Tambah/edit/hapus kategori skill beserta item skill di dalamnya dan pengaturan urutan tampil (`display_order`).
6. **CRUD Work Experience:**
   * Input form dwibahasa (`_id` dan `_en`) untuk setiap pengalaman kerja.
7. **CRUD Featured Projects:**
   * Tambah proyek satu per satu dengan unggahan gambar cover, judul, deskripsi (`_id` dan `_en`), daftar teknologi/database, tautan *Live Demo*, tautan *GitHub*, serta status **Published / Draft**.
8. **Inbox Pesan Masuk:**
   * Daftar pesan dari pengunjung melalui form *Contact* dengan penanda status sudah dibaca (`is_read`).

---

## 5. Skema Database PostgreSQL (Supabase Migration SQL)

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES (Central Hub, 1:1 with auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL DEFAULT 'Guruh Fillah Alfariza',
    hero_brand_name VARCHAR(50) NOT NULL DEFAULT 'ALFARIZA',
    active_role_badges TEXT[] NOT NULL DEFAULT ARRAY['Web Dev', 'IT Support'],
    marquee_roles TEXT[] NOT NULL DEFAULT ARRAY['Web Developer', 'IT Support', 'Data Analyst', 'Quality Assurance'],
    about_bio_id TEXT NOT NULL,
    about_bio_en TEXT NOT NULL,
    casual_photo_path TEXT,
    formal_photo_path TEXT,
    cv_file_path TEXT,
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
CREATE TABLE public.about_role_highlights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role_title VARCHAR(100) NOT NULL,
    icon_name VARCHAR(50) NOT NULL DEFAULT 'code-2',
    tech_tags TEXT[] NOT NULL DEFAULT '{}',
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. SKILL CATEGORIES (1:N from profiles)
CREATE TABLE public.skill_categories (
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
CREATE TABLE public.skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES public.skill_categories(id) ON DELETE CASCADE,
    skill_name VARCHAR(100) NOT NULL,
    display_order INT NOT NULL DEFAULT 0
);

-- 5. WORK EXPERIENCES (1:N from profiles)
CREATE TABLE public.work_experiences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    position_title VARCHAR(150) NOT NULL,
    company_name VARCHAR(150) NOT NULL,
    period_label_id VARCHAR(100) NOT NULL,
    period_label_en VARCHAR(100) NOT NULL,
    description_id TEXT NOT NULL,
    description_en TEXT NOT NULL,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. PROJECTS (1:N from profiles)
CREATE TABLE public.projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    category_tag VARCHAR(80) NOT NULL,
    title VARCHAR(150) NOT NULL,
    cover_image_path TEXT NOT NULL,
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

-- 7. CONTACT MESSAGES (1:N from profiles)
CREATE TABLE public.contact_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    sender_name VARCHAR(150) NOT NULL,
    sender_email VARCHAR(150) NOT NULL,
    message_body TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.about_role_highlights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Public Read Access
CREATE POLICY "Public read profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Public read role highlights" ON public.about_role_highlights FOR SELECT USING (true);
CREATE POLICY "Public read skill categories" ON public.skill_categories FOR SELECT USING (true);
CREATE POLICY "Public read skills" ON public.skills FOR SELECT USING (true);
CREATE POLICY "Public read experiences" ON public.work_experiences FOR SELECT USING (true);
CREATE POLICY "Public read published projects" ON public.projects FOR SELECT USING (is_published = true);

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
CREATE POLICY "Admin manage messages" ON public.contact_messages FOR ALL USING (auth.uid() = profile_id);
```

---

## 6. Spesifikasi API Backend (Node.js + Express + TypeScript)

| Method | Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/portfolio` | Publik | Mengambil seluruh data portofolio teragregasi (`profile`, `roleHighlights`, `skills`, `experiences`, `projects`) untuk inisialisasi awal halaman utama. |
| `POST` | `/api/v1/contact` | Publik | Menerima dan memvalidasi kiriman pesan dari form *Contact* lalu menyimpannya ke tabel `contact_messages`. |
| `PUT` | `/api/v1/admin/profile` | Admin (JWT) | Memperbarui data profil, bio (`ID/EN`), *checkbox* `active_role_badges`, dan toggle `is_available_for_work`. |
| `POST` | `/api/v1/admin/upload/media` | Admin (JWT) | Menerima *multipart file upload* (`casual_photo`, `formal_photo`, atau `cv_pdf`), melakukan kompresi `.webp` (untuk gambar) / validasi PDF, lalu mengunggah ke Supabase Storage. |
| `POST / PUT / DELETE` | `/api/v1/admin/role-highlights/:id?` | Admin (JWT) | Mengelola kotak keahlian & ikon di bagian *About Me*. |
| `POST / PUT / DELETE` | `/api/v1/admin/skills/:id?` | Admin (JWT) | Mengelola kategori dan daftar item *Technical Skills*. |
| `POST / PUT / DELETE` | `/api/v1/admin/experiences/:id?` | Admin (JWT) | Mengelola riwayat pengalaman kerja (`ID/EN`). |
| `POST / PUT / DELETE` | `/api/v1/admin/projects/:id?` | Admin (JWT) | Mengelola proyek unggulan beserta unggahan gambar cover langsung (`multipart/form-data`). |
| `GET / PATCH` | `/api/v1/admin/messages/:id?` | Admin (JWT) | Melihat daftar pesan masuk dan menandai pesan sudah dibaca (`is_read = true`). |

---

## 7. Non-Functional Requirements & Acceptance Criteria
1. **Performa & Optimasi Aset:** Seluruh gambar yang diunggah admin otomatis dikonversi ke format `.webp` dengan lebar maksimal `1200px` untuk menjaga skor *Lighthouse Performance* $\ge 90$.
2. **Responsivitas Penuh:** Tampilan teruji rapi pada ukuran layar *Mobile* (`360px - 430px`), *Tablet* (`768px - 1024px`), dan *Desktop* (`1280px+`) tanpa adanya *horizontal overflow*.
3. **Integritas Data:** Penghapusan kategori skill atau proyek otomatis menghapus data turunan dan file gambar terkait di Supabase Storage agar tidak menyisakan file yatim (*orphan files*).

