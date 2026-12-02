import React, { useEffect, useState } from 'react';
import { Check, FileText, Plus, Save, Upload, X } from 'lucide-react';
import { ROLE_BADGE_OPTIONS } from '../../data/seedPortfolio';
import { usePortfolio } from '../../context/PortfolioContext';
import { ResolvedImage } from '../common/ResolvedImage';
import type { ConfirmRequest } from './ActionConfirmModal';

interface ProfileMediaPanelProps {
  onNotify: (msg: string) => void;
  onConfirmAction: (req: ConfirmRequest) => void;
}

export const ProfileMediaPanel: React.FC<ProfileMediaPanelProps> = ({
  onNotify,
  onConfirmAction,
}) => {
  const { portfolio, updateProfile, uploadProfileMedia } = usePortfolio();
  const { profile } = portfolio;

  const [newRoleInput, setNewRoleInput] = useState('');
  const [fullName, setFullName] = useState(profile.full_name);
  const [brandName, setBrandName] = useState(profile.hero_brand_name);
  const [marqueeText, setMarqueeText] = useState(profile.marquee_roles.join(', '));
  const [bioId, setBioId] = useState(profile.about_bio_id);
  const [bioEn, setBioEn] = useState(profile.about_bio_en);
  const [availLabelId, setAvailLabelId] = useState(profile.available_label_id);
  const [availLabelEn, setAvailLabelEn] = useState(profile.available_label_en);
  const [email, setEmail] = useState(profile.email);
  const [githubUrl, setGithubUrl] = useState(profile.github_url);
  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedin_url);
  const [instagramUrl, setInstagramUrl] = useState(profile.instagram_url);
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    setFullName(profile.full_name);
    setBrandName(profile.hero_brand_name);
    setMarqueeText(profile.marquee_roles.join(', '));
    setBioId(profile.about_bio_id);
    setBioEn(profile.about_bio_en);
    setAvailLabelId(profile.available_label_id);
    setAvailLabelEn(profile.available_label_en);
    setEmail(profile.email);
    setGithubUrl(profile.github_url);
    setLinkedinUrl(profile.linkedin_url);
    setInstagramUrl(profile.instagram_url);
  }, [profile]);

  const handleToggleAvailable = async () => {
    const next = !profile.is_available_for_work;
    try {
      await updateProfile({ is_available_for_work: next });
      onNotify(
        next ? 'Status kerja diaktifkan (Available for Work).' : 'Badge status kerja disembunyikan.'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal memperbarui status kerja.');
    }
  };

  const roleOptions = Array.from(
    new Set([
      ...(profile.role_badge_options && profile.role_badge_options.length > 0
        ? profile.role_badge_options
        : ROLE_BADGE_OPTIONS),
      ...profile.active_role_badges,
    ])
  );

  const handleToggleRoleBadge = async (role: string) => {
    const exists = profile.active_role_badges.includes(role);
    const updated = exists
      ? profile.active_role_badges.filter((r) => r !== role)
      : [...profile.active_role_badges, role];
    try {
      await updateProfile({ active_role_badges: updated });
      onNotify('Role badge utama diperbarui.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal memperbarui role badge.');
    }
  };

  const handleAddRoleOption = () => {
    const trimmed = newRoleInput.trim();
    if (!trimmed) return;
    if (roleOptions.some((r) => r.toLowerCase() === trimmed.toLowerCase())) {
      onNotify(`Role "${trimmed}" sudah ada dalam daftar.`);
      return;
    }

    const nextOptions = [...roleOptions, trimmed];
    const nextActive = profile.active_role_badges.includes(trimmed)
      ? profile.active_role_badges
      : [...profile.active_role_badges, trimmed];

    onConfirmAction({
      title: 'Konfirmasi Tambah Role Utama',
      description: `Apakah Anda yakin ingin menambahkan role "${trimmed}" ke daftar role utama?`,
      confirmText: 'Ya, Tambahkan',
      onConfirm: async () => {
        try {
          await updateProfile({
            role_badge_options: nextOptions,
            active_role_badges: nextActive,
          });
          setNewRoleInput('');
          onNotify(`Role "${trimmed}" berhasil ditambahkan dan diaktifkan.`);
        } catch (err) {
          onNotify(err instanceof Error ? err.message : 'Gagal menambahkan role baru.');
        }
      },
    });
  };

  const handleRemoveRoleOption = (role: string) => {
    if (roleOptions.length <= 1) {
      onNotify('Minimal harus menyisakan 1 pilihan role.');
      return;
    }
    const nextOptions = roleOptions.filter((r) => r !== role);
    const nextActive = profile.active_role_badges.filter((r) => r !== role);
    onConfirmAction({
      title: 'Hapus Pilihan Role?',
      description: `Apakah Anda yakin ingin menghapus "${role}" dari daftar pilihan role?`,
      confirmText: 'Ya, Hapus',
      variant: 'rose',
      onConfirm: async () => {
        try {
          await updateProfile({
            role_badge_options: nextOptions,
            active_role_badges: nextActive,
          });
          onNotify(`Role "${role}" berhasil dihapus dari pilihan.`);
        } catch (err) {
          onNotify(err instanceof Error ? err.message : 'Gagal menghapus role.');
        }
      },
    });
  };

  const handleSaveText = (e: React.FormEvent) => {
    e.preventDefault();
    const marqueeArray = marqueeText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onConfirmAction({
      title: 'Konfirmasi Simpan Perubahan Profil',
      description: 'Apakah Anda yakin ingin menyimpan perubahan pada data profil, bio, dan tautan kontak?',
      confirmText: 'Ya, Simpan Perubahan',
      onConfirm: async () => {
        try {
          await updateProfile({
            full_name: fullName.trim() || 'Guruh Fillah Alfariza',
            hero_brand_name: brandName.trim() || 'ALFARIZA',
            marquee_roles: marqueeArray.length > 0 ? marqueeArray : ['Web Developer'],
            about_bio_id: bioId.trim(),
            about_bio_en: bioEn.trim(),
            available_label_id: availLabelId.trim() || 'Available for Work',
            available_label_en: availLabelEn.trim() || 'Available for Work',
            email: email.trim(),
            github_url: githubUrl.trim(),
            linkedin_url: linkedinUrl.trim(),
            instagram_url: instagramUrl.trim(),
          });
          onNotify('Data profil & kontak berhasil disimpan.');
        } catch (err) {
          onNotify(err instanceof Error ? err.message : 'Gagal menyimpan perubahan profil.');
        }
      },
    });
  };

  const handleFileChange = (
    target: 'casual_photo' | 'formal_photo' | 'cv_pdf',
    file?: File
  ) => {
    if (!file) return;
    const targetLabel =
      target === 'cv_pdf'
        ? `dokumen CV "${file.name}"`
        : target === 'casual_photo'
          ? `Foto Kasual Hero "${file.name}"`
          : `Foto Formal About Me "${file.name}"`;

    onConfirmAction({
      title: 'Konfirmasi Unggah Berkas',
      description: `Apakah Anda yakin ingin mengunggah dan mengganti ${targetLabel}?`,
      confirmText: 'Ya, Unggah & Simpan',
      onConfirm: async () => {
        setUploadError('');
        setUploadingTarget(target);
        try {
          await uploadProfileMedia(target, file);
          onNotify(
            target === 'cv_pdf'
              ? `Dokumen CV "${file.name}" berhasil diunggah.`
              : 'Gambar dikompresi ke .webp (max 1200px) & berhasil diperbarui.'
          );
        } catch (err) {
          setUploadError(err instanceof Error ? err.message : 'Gagal mengunggah file.');
        } finally {
          setUploadingTarget(null);
        }
      },
    });
  };

  return (
    <div className="space-y-8">
      {/* Top Controls: Available Switch + Role Check Buttons */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Status Kerja Toggle */}
        <div className="rounded-2xl border border-slate-800 bg-[#0e1523] p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-white">
                Status Ketersediaan Kerja (Available for Work)
              </h3>
              <p className="text-xs text-slate-400">
                Menampilkan atau menyembunyikan lencana lampu hijau berkedip di pojok kanan bawah halaman publik.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.is_available_for_work}
              onClick={handleToggleAvailable}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition ${
                profile.is_available_for_work
                  ? 'border-emerald-400 bg-emerald-500/30'
                  : 'border-slate-700 bg-slate-800'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full transition ${
                  profile.is_available_for_work
                    ? 'translate-x-5 bg-emerald-400 shadow-[0_0_10px_#10b981]'
                    : 'translate-x-0 bg-slate-400'
                }`}
              />
            </button>
          </div>
          <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5 font-mono text-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                profile.is_available_for_work ? 'bg-emerald-400' : 'bg-slate-500'
              }`}
            />
            <span className={profile.is_available_for_work ? 'text-emerald-300' : 'text-slate-400'}>
              {profile.is_available_for_work ? 'ACTIVE — Badge Visible' : 'HIDDEN — Badge Off'}
            </span>
          </div>
        </div>

        {/* Role Check Buttons + Tambah Role Kustom */}
        <div className="rounded-2xl border border-slate-800 bg-[#0e1523] p-6">
          <h3 className="font-display text-base font-bold text-white">
            Role Utama (About Me Check Buttons)
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Centang kombinasi peran yang ditampilkan di bagian atas About Me, atau tambahkan role baru sesuai kebutuhan.
          </p>

          <div className="mt-4 flex gap-2">
            <input
              type="text"
              value={newRoleInput}
              onChange={(e) => setNewRoleInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleAddRoleOption();
                }
              }}
              placeholder="Tambah role baru (mis. UI/UX, DevOps)..."
              maxLength={60}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              onClick={() => void handleAddRoleOption()}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {roleOptions.map((role) => {
              const checked = profile.active_role_badges.includes(role);
              return (
                <div
                  key={role}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition ${
                    checked
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => void handleToggleRoleBadge(role)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left text-xs font-semibold"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                          : 'border-slate-600'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <span className="truncate">{role}</span>
                  </button>
                  {roleOptions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => void handleRemoveRoleOption(role)}
                      title={`Hapus pilihan ${role}`}
                      aria-label={`Hapus pilihan ${role}`}
                      className="rounded-md p-1 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Direct Media & Document Uploads (No External URL Input) */}
      <div className="rounded-2xl border border-slate-800 bg-[#0e1523] p-6">
        <div className="mb-5">
          <h3 className="font-display text-base font-bold text-white">
            Manajemen Media & Dokumen CV (Direct Upload Only)
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Unggah file langsung dari perangkat. Gambar otomatis dikompresi ke format <code className="text-emerald-300">.webp</code> (lebar maks 1200px).
          </p>
        </div>

        {uploadError && (
          <div className="mb-4 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
            {uploadError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Casual Photo Upload */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="mb-3 space-y-2">
              <p className="font-mono text-xs font-semibold text-slate-200">Foto Kasual (Hero)</p>
              <div className="aspect-[3/4] max-h-52 w-full overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
                <ResolvedImage
                  srcPath={profile.casual_photo_path}
                  fallbackPath="/assets/casual-hero.jpg"
                  alt="Hero casual preview"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingTarget === 'casual_photo' ? 'Memproses WebP...' : 'Unggah Foto Kasual'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  handleFileChange('casual_photo', file);
                }}
              />
            </label>
          </div>

          {/* Formal Photo Upload */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="mb-3 space-y-2">
              <p className="font-mono text-xs font-semibold text-slate-200">Foto Formal (About Me)</p>
              <div className="aspect-[3/4] max-h-52 w-full overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
                <ResolvedImage
                  srcPath={profile.formal_photo_path}
                  fallbackPath="/assets/formal-about.svg"
                  alt="About formal preview"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-2 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/20">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingTarget === 'formal_photo' ? 'Memproses WebP...' : 'Unggah Foto Formal'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  handleFileChange('formal_photo', file);
                }}
              />
            </label>
          </div>

          {/* CV PDF Upload */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="space-y-3">
              <p className="font-mono text-xs font-semibold text-slate-200">Dokumen CV (.pdf)</p>
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-700 bg-slate-900/60 px-4 py-10 text-center">
                <FileText className="mb-2 h-9 w-9 text-emerald-400" />
                <p className="max-w-full truncate font-mono text-xs text-slate-200">
                  {profile.cv_file_name || 'Guruh-Fillah-Alfariza-CV.pdf'}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">Hanya menerima format PDF</p>
              </div>
            </div>
            <label className="mt-3 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingTarget === 'cv_pdf' ? 'Mengunggah PDF...' : 'Unggah CV PDF Baru'}</span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  handleFileChange('cv_pdf', file);
                }}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Text & Social Form */}
      <form onSubmit={handleSaveText} className="space-y-5 rounded-2xl border border-slate-800 bg-[#0e1523] p-6">
        <h3 className="font-display text-base font-bold text-white">
          Identitas, Bio Dwibahasa (ID/EN) & Tautan Sosial
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Nama Lengkap</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Hero Display Brand</label>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">
            Marquee Roles (pisahkan dengan koma)
          </label>
          <input
            type="text"
            value={marqueeText}
            onChange={(e) => setMarqueeText(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">About Bio (Indonesia)</label>
            <textarea
              rows={4}
              value={bioId}
              onChange={(e) => setBioId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">About Bio (English)</label>
            <textarea
              rows={4}
              value={bioEn}
              onChange={(e) => setBioEn(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Label Badge Kerja (ID)</label>
            <input
              type="text"
              value={availLabelId}
              onChange={(e) => setAvailLabelId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Label Badge Kerja (EN)</label>
            <input
              type="text"
              value={availLabelEn}
              onChange={(e) => setAvailLabelEn(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Email Publik</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">GitHub URL</label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">LinkedIn URL</label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Instagram URL</label>
            <input
              type="url"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-sky-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110"
        >
          <Save className="h-4 w-4" />
          <span>Simpan Perubahan Profil</span>
        </button>
      </form>
    </div>
  );
};
