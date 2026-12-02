import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { loadConfig, type ServerConfig } from '../config/env.js';
import { LocalRepository } from '../repositories/localRepository.js';
import { SupabaseRepository } from '../repositories/supabaseRepository.js';
import { hashPassword, verifyPassword } from '../utils/passwordHash.js';

describe('ALFARIZA Backend API End-to-End Verification', () => {
  let tmpDir = '';
  let storageDir = '';
  let app: ReturnType<typeof createApp>;
  let authToken = '';
  const plainTestPassword = 'test-password-2026';

  const testConfig: ServerConfig = {
    port: 4099,
    nodeEnv: 'test',
    corsOrigin: 'http://localhost:5173',
    dataDriver: 'local',
    localAdminEmail: 'alfariza@portofolio.com',
    localAdminPasswordHash: hashPassword(plainTestPassword),
    localJwtSecret: 'test-jwt-secret-key',
    supabaseUrl: '',
    supabaseAnonKey: '',
    supabaseServiceRoleKey: '',
    supabaseStorageBucket: 'portfolio-assets',
    adminUserId: '',
  };

  beforeAll(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'alfariza-api-test-'));
    const dataDir = path.join(tmpDir, 'data');
    storageDir = path.join(tmpDir, 'storage', 'portfolio-assets');

    const repo = new LocalRepository({
      dataDir,
      storageDir,
      adminEmail: testConfig.localAdminEmail,
      adminPasswordHash: testConfig.localAdminPasswordHash,
      jwtSecret: testConfig.localJwtSecret,
    });

    app = createApp({ config: testConfig, repository: repo, storageDir });
  });

  afterAll(async () => {
    if (tmpDir) {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  function resolveStoredDiskPath(publicStorageUrl: string): string {
    const rel = publicStorageUrl.replace('/storage/portfolio-assets/', '');
    return path.join(storageDir, rel);
  }

  it('GET /api/v1/health returns ok and driver status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.driver).toBe('local');
  });

  it('GET /api/v1/portfolio returns aggregated public portfolio data', async () => {
    const res = await request(app).get('/api/v1/portfolio');
    expect(res.status).toBe(200);
    expect(res.body.profile.hero_brand_name).toBe('ALFARIZA');
    expect(Array.isArray(res.body.roleHighlights)).toBe(true);
    expect(Array.isArray(res.body.skills)).toBe(true);
    expect(Array.isArray(res.body.experiences)).toBe(true);
    expect(Array.isArray(res.body.projects)).toBe(true);
    expect(res.body.projects.every((p: { is_published: boolean }) => p.is_published)).toBe(true);
  });

  it('POST /api/v1/contact validates input and stores message', async () => {
    const invalidRes = await request(app).post('/api/v1/contact').send({
      sender_name: 'Tester',
      sender_email: 'not-an-email',
      message_body: 'Hello',
    });
    expect(invalidRes.status).toBe(400);

    const validRes = await request(app).post('/api/v1/contact').send({
      sender_name: 'QA Verifier',
      sender_email: 'qa@example.com',
      message_body: 'Testing public contact form API.',
    });
    expect(validRes.status).toBe(201);
    expect(validRes.body.data.sender_name).toBe('QA Verifier');
    expect(validRes.body.data.is_read).toBe(false);
  });

  it('Verifies scrypt password hashing and configured admin credentials from .env', () => {
    const envConfig = loadConfig();
    expect(envConfig.localAdminEmail).toBe('alfariza@portofolio.com');
    expect(envConfig.localAdminPasswordHash.startsWith('scrypt$')).toBe(true);
    expect(verifyPassword('Zupai54321', envConfig.localAdminPasswordHash)).toBe(true);
    expect(verifyPassword('WrongPassword', envConfig.localAdminPasswordHash)).toBe(false);
  });

  it('Rejects protected admin routes without valid JWT and authenticates admin login', async () => {
    const unauthRes = await request(app).put('/api/v1/admin/profile').send({ full_name: 'Hacker' });
    expect(unauthRes.status).toBe(401);

    const badTokenRes = await request(app)
      .get('/api/v1/admin/messages')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(badTokenRes.status).toBe(401);

    const wrongLoginRes = await request(app).post('/api/v1/admin/auth/login').send({
      email: testConfig.localAdminEmail,
      password: 'wrong-password',
    });
    expect(wrongLoginRes.status).toBe(401);

    const loginRes = await request(app).post('/api/v1/admin/auth/login').send({
      email: testConfig.localAdminEmail,
      password: plainTestPassword,
    });
    expect(loginRes.status).toBe(200);
    expect(typeof loginRes.body.token).toBe('string');
    authToken = loginRes.body.token;

    const meRes = await request(app)
      .get('/api/v1/admin/auth/me')
      .set('Authorization', `Bearer ${authToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe(testConfig.localAdminEmail);
  });

  it('PUT /api/v1/admin/profile updates bio, extensible role_badge_options, active_role_badges, and availability toggle', async () => {
    const updateRes = await request(app)
      .put('/api/v1/admin/profile')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        role_badge_options: [
          'Web Dev',
          'IT Support',
          'Data Analyst',
          'Quality Assurance',
          'Cloud Engineer',
        ],
        active_role_badges: ['Web Dev', 'Data Analyst', 'Cloud Engineer'],
        is_available_for_work: false,
        about_bio_en: 'Updated bilingual bio from backend integration test.',
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.profile.is_available_for_work).toBe(false);
    expect(updateRes.body.profile.role_badge_options).toContain('Cloud Engineer');
    expect(updateRes.body.profile.active_role_badges).toEqual([
      'Web Dev',
      'Data Analyst',
      'Cloud Engineer',
    ]);

    const pubRes = await request(app).get('/api/v1/portfolio');
    expect(pubRes.body.profile.about_bio_en).toBe(
      'Updated bilingual bio from backend integration test.'
    );
    expect(pubRes.body.profile.role_badge_options).toContain('Cloud Engineer');
    expect(pubRes.body.profile.is_available_for_work).toBe(false);
  });

  it('POST /api/v1/admin/upload/media compresses images to <=1200px .webp, validates PDFs, and deletes old files', async () => {
    // Generate oversized 2000x1400 PNG image
    const bigPng = await sharp({
      create: {
        width: 2000,
        height: 1400,
        channels: 3,
        background: { r: 16, g: 185, b: 129 },
      },
    })
      .png()
      .toBuffer();

    const firstUpload = await request(app)
      .post('/api/v1/admin/upload/media')
      .set('Authorization', `Bearer ${authToken}`)
      .field('target', 'casual_photo')
      .attach('file', bigPng, { filename: 'casual.png', contentType: 'image/png' });

    expect(firstUpload.status).toBe(200);
    expect(firstUpload.body.url).toMatch(/\.webp$/);
    expect(firstUpload.body.dimensions.width).toBe(1200);

    const firstDiskPath = resolveStoredDiskPath(firstUpload.body.url);
    const firstMeta = await sharp(await fs.readFile(firstDiskPath)).metadata();
    expect(firstMeta.format).toBe('webp');
    expect(firstMeta.width).toBe(1200);

    // Upload replacement casual_photo and verify old file is removed (no orphan)
    const secondUpload = await request(app)
      .post('/api/v1/admin/upload/media')
      .set('Authorization', `Bearer ${authToken}`)
      .field('target', 'casual_photo')
      .attach('file', bigPng, { filename: 'casual2.png', contentType: 'image/png' });

    expect(secondUpload.status).toBe(200);
    await expect(fs.access(firstDiskPath)).rejects.toThrow();
    await expect(fs.access(resolveStoredDiskPath(secondUpload.body.url))).resolves.toBeUndefined();

    // Reject fake PDF
    const fakePdf = await request(app)
      .post('/api/v1/admin/upload/media')
      .set('Authorization', `Bearer ${authToken}`)
      .field('target', 'cv_pdf')
      .attach('file', Buffer.from('not-a-pdf-file'), {
        filename: 'fake.pdf',
        contentType: 'application/pdf',
      });
    expect(fakePdf.status).toBe(400);

    // Accept real PDF and preserve exact filename on download
    const validPdf = await request(app)
      .post('/api/v1/admin/upload/media')
      .set('Authorization', `Bearer ${authToken}`)
      .field('target', 'cv_pdf')
      .attach('file', Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF\n'), {
        filename: 'CV_Alfariza_Original.pdf',
        contentType: 'application/pdf',
      });
    expect(validPdf.status).toBe(200);
    expect(validPdf.body.url).toMatch(/\.pdf$/);
    expect(validPdf.body.profile.cv_file_name).toBe('CV_Alfariza_Original.pdf');
    await expect(fs.access(resolveStoredDiskPath(validPdf.body.url))).resolves.toBeUndefined();

    const cvDownloadRes = await request(app).get('/api/v1/cv/download');
    expect(cvDownloadRes.status).toBe(200);
    expect(cvDownloadRes.headers['content-type']).toMatch(/application\/pdf/);
    expect(cvDownloadRes.headers['content-disposition']).toContain('CV_Alfariza_Original.pdf');
  });

  it('Supports full CRUD for Role Highlights, Technical Skills, and Work Experiences', async () => {
    // Role Highlight CRUD
    const rhCreate = await request(app)
      .post('/api/v1/admin/role-highlights')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        role_title: 'Cloud Architect',
        icon_name: 'cloud',
        tech_tags: ['AWS', 'Docker'],
        display_order: 10,
      });
    expect(rhCreate.status).toBe(201);
    const rhId = rhCreate.body.roleHighlight.id as string;

    const rhUpdate = await request(app)
      .put(`/api/v1/admin/role-highlights/${rhId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ role_title: 'DevOps & Cloud' });
    expect(rhUpdate.status).toBe(200);
    expect(rhUpdate.body.roleHighlight.role_title).toBe('DevOps & Cloud');

    const rhDel = await request(app)
      .delete(`/api/v1/admin/role-highlights/${rhId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(rhDel.status).toBe(200);

    // Skills CRUD
    const skCreate = await request(app)
      .post('/api/v1/admin/skills')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        category_name_id: 'Keamanan Aplikasi',
        category_name_en: 'App Security',
        icon_name: 'shield-check',
        accent_color: 'emerald',
        display_order: 7,
        skillNames: ['OWASP', 'JWT'],
      });
    expect(skCreate.status).toBe(201);
    expect(skCreate.body.category.skills).toHaveLength(2);
    const skId = skCreate.body.category.id as string;

    const skUpdate = await request(app)
      .put(`/api/v1/admin/skills/${skId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ skillNames: ['OWASP ZAP', 'JWT', 'TLS'] });
    expect(skUpdate.status).toBe(200);
    expect(skUpdate.body.category.skills).toHaveLength(3);

    const skDel = await request(app)
      .delete(`/api/v1/admin/skills/${skId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(skDel.status).toBe(200);

    // Experience CRUD (including organization & role_points)
    const expCreate = await request(app)
      .post('/api/v1/admin/experiences')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        experience_type: 'organization',
        position_title: 'Lead Developer',
        company_name: 'Tech Community',
        period_label_id: '2025 — Sekarang',
        period_label_en: '2025 — Present',
        description_id: 'Memimpin komunitas developer.',
        description_en: 'Led developer community.',
        role_points_id: ['Mengadakan workshop', 'Mengelola web komunitas'],
        role_points_en: ['Hosted workshops', 'Maintained community website'],
        display_order: 0,
      });
    expect(expCreate.status).toBe(201);
    expect(expCreate.body.experience.experience_type).toBe('organization');
    expect(expCreate.body.experience.role_points_id).toHaveLength(2);
    const expId = expCreate.body.experience.id as string;

    const expUpdate = await request(app)
      .put(`/api/v1/admin/experiences/${expId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ company_name: 'Alfariza Core Systems' });
    expect(expUpdate.status).toBe(200);
    expect(expUpdate.body.experience.company_name).toBe('Alfariza Core Systems');

    const expDel = await request(app)
      .delete(`/api/v1/admin/experiences/${expId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(expDel.status).toBe(200);
  });

  it('Manages Featured Projects with Draft/Published visibility, WebP cover upload, and orphan file cleanup', async () => {
    const coverPng = await sharp({
      create: {
        width: 1600,
        height: 900,
        channels: 3,
        background: { r: 56, g: 189, b: 248 },
      },
    })
      .png()
      .toBuffer();

    // Create Draft project with cover + gallery image
    const createRes = await request(app)
      .post('/api/v1/admin/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .field('category_tag', 'Backend Engineering')
      .field('title', 'Draft Telemetry Engine')
      .field('description_id', 'Deskripsi draft ID')
      .field('description_en', 'Draft description EN')
      .field('tech_stack', JSON.stringify(['Node.js', 'Express', 'Sharp']))
      .field('is_published', 'false')
      .field('display_order', '9')
      .attach('cover', coverPng, { filename: 'cover1.png', contentType: 'image/png' })
      .attach('gallery', coverPng, { filename: 'slide1.png', contentType: 'image/png' });

    expect(createRes.status).toBe(201);
    const projectId = createRes.body.project.id as string;
    const firstCoverUrl = createRes.body.project.cover_image_path as string;
    const firstGalleryUrl = createRes.body.project.gallery_images[0] as string;
    const firstCoverDisk = resolveStoredDiskPath(firstCoverUrl);
    expect(firstCoverUrl).toMatch(/\.webp$/);
    expect(firstGalleryUrl).toMatch(/\.webp$/);
    await expect(fs.access(firstCoverDisk)).resolves.toBeUndefined();
    await expect(fs.access(resolveStoredDiskPath(firstGalleryUrl))).resolves.toBeUndefined();

    // Draft should NOT appear in public portfolio, MUST appear in admin portfolio
    const publicBefore = await request(app).get('/api/v1/portfolio');
    expect(publicBefore.body.projects.some((p: { id: string }) => p.id === projectId)).toBe(false);
    const adminList = await request(app)
      .get('/api/v1/admin/portfolio')
      .set('Authorization', `Bearer ${authToken}`);
    expect(adminList.body.projects.some((p: { id: string }) => p.id === projectId)).toBe(true);

    // Publish & replace cover -> old cover must be deleted
    const updateRes = await request(app)
      .put(`/api/v1/admin/projects/${projectId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .field('is_published', 'true')
      .field('title', 'Published Telemetry Engine')
      .attach('cover', coverPng, { filename: 'cover2.png', contentType: 'image/png' });

    expect(updateRes.status).toBe(200);
    const secondCoverDisk = resolveStoredDiskPath(updateRes.body.project.cover_image_path);
    await expect(fs.access(firstCoverDisk)).rejects.toThrow();
    await expect(fs.access(secondCoverDisk)).resolves.toBeUndefined();

    const publicAfter = await request(app).get('/api/v1/portfolio');
    expect(publicAfter.body.projects.some((p: { id: string }) => p.id === projectId)).toBe(true);

    // Delete project -> second cover and gallery image must also be deleted (zero orphan files)
    const delRes = await request(app)
      .delete(`/api/v1/admin/projects/${projectId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(delRes.status).toBe(200);
    await expect(fs.access(secondCoverDisk)).rejects.toThrow();
    await expect(fs.access(resolveStoredDiskPath(firstGalleryUrl))).rejects.toThrow();
  });

  it('Supports Certificate CRUD with optional expiry/score, image upload, and show_image visibility toggle', async () => {
    const certPng = await sharp({
      create: {
        width: 1400,
        height: 900,
        channels: 3,
        background: { r: 16, g: 185, b: 129 },
      },
    })
      .png()
      .toBuffer();

    const createRes = await request(app)
      .post('/api/v1/admin/certificates')
      .set('Authorization', `Bearer ${authToken}`)
      .field('title', 'AWS Cloud Practitioner')
      .field('issuer', 'Amazon Web Services')
      .field('issue_year', '2025')
      .field('expiry_year', '')
      .field('score', '920/1000')
      .field('show_image', 'true')
      .field('display_order', '5')
      .attach('image', certPng, { filename: 'aws-cert.png', contentType: 'image/png' });

    expect(createRes.status).toBe(201);
    const certId = createRes.body.certificate.id as string;
    const certImgUrl = createRes.body.certificate.image_path as string;
    expect(certImgUrl).toMatch(/\.webp$/);
    expect(createRes.body.certificate.show_image).toBe(true);
    expect(createRes.body.certificate.score).toBe('920/1000');

    const updateRes = await request(app)
      .put(`/api/v1/admin/certificates/${certId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .field('show_image', 'false')
      .field('expiry_year', '2028')
      .attach('image', Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF\n'), {
        filename: 'aws-cert.pdf',
        contentType: 'application/pdf',
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.certificate.show_image).toBe(false);
    expect(updateRes.body.certificate.expiry_year).toBe('2028');
    const certPdfUrl = updateRes.body.certificate.image_path as string;
    expect(certPdfUrl).toMatch(/\.pdf$/);
    await expect(fs.access(resolveStoredDiskPath(certImgUrl))).rejects.toThrow();
    await expect(fs.access(resolveStoredDiskPath(certPdfUrl))).resolves.toBeUndefined();

    const pubRes = await request(app).get('/api/v1/portfolio');
    expect(
      pubRes.body.certificates.some(
        (c: { id: string; show_image: boolean; image_path: string }) =>
          c.id === certId && c.show_image === false && c.image_path === certPdfUrl
      )
    ).toBe(true);

    const delRes = await request(app)
      .delete(`/api/v1/admin/certificates/${certId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(delRes.status).toBe(200);
    await expect(fs.access(resolveStoredDiskPath(certPdfUrl))).rejects.toThrow();
  });

  it('Manages Inbox messages (list, mark read, delete)', async () => {
    const listRes = await request(app)
      .get('/api/v1/admin/messages')
      .set('Authorization', `Bearer ${authToken}`);
    expect(listRes.status).toBe(200);

    const qaMsg = listRes.body.messages.find(
      (m: { sender_name: string }) => m.sender_name === 'QA Verifier'
    );
    expect(qaMsg).toBeDefined();

    const patchRes = await request(app)
      .patch(`/api/v1/admin/messages/${qaMsg.id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ is_read: true });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.message.is_read).toBe(true);

    const delRes = await request(app)
      .delete(`/api/v1/admin/messages/${qaMsg.id}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(delRes.status).toBe(200);
  });

  it('Instantiates SupabaseRepository on Node 20 without WebSocket runtime error', () => {
    const sbConfig: ServerConfig = {
      ...testConfig,
      dataDriver: 'supabase',
      supabaseUrl: 'https://example-project.supabase.co',
      supabaseAnonKey: 'dummy-anon-key',
      supabaseServiceRoleKey: 'dummy-service-role-key',
    };
    const sbRepo = new SupabaseRepository(sbConfig);
    expect(sbRepo.getDriverName()).toBe('supabase');
  });
});
