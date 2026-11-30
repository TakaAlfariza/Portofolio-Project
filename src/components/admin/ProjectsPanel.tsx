import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import type { Project } from '../../types/portfolio';
import { ResolvedImage } from '../common/ResolvedImage';

interface ProjectsPanelProps {
  onNotify: (msg: string) => void;
}

export const ProjectsPanel: React.FC<ProjectsPanelProps> = ({ onNotify }) => {
  const { portfolio, createProject, updateProject, deleteProject } = usePortfolio();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [categoryTag, setCategoryTag] = useState('Web Development');
  const [title, setTitle] = useState('');
  const [descId, setDescId] = useState('');
  const [descEn, setDescEn] = useState('');
  const [techStackText, setTechStackText] = useState('');
  const [liveDemoUrl, setLiveDemoUrl] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [displayOrder, setDisplayOrder] = useState(portfolio.projects.length + 1);
  const [coverFile, setCoverFile] = useState<File | undefined>(undefined);
  const [previewObjectUrl, setPreviewObjectUrl] = useState<string>('');
  const [existingCoverPath, setExistingCoverPath] = useState<string>('/assets/project-ecommerce.jpg');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl);
      }
    };
  }, [previewObjectUrl]);

  const resetForm = () => {
    setEditingId(null);
    setCategoryTag('Web Development');
    setTitle('');
    setDescId('');
    setDescEn('');
    setTechStackText('');
    setLiveDemoUrl('');
    setRepoUrl('');
    setIsPublished(true);
    setDisplayOrder(portfolio.projects.length + 1);
    setCoverFile(undefined);
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      setPreviewObjectUrl('');
    }
    setExistingCoverPath('/assets/project-ecommerce.jpg');
  };

  const startEdit = (proj: Project) => {
    setEditingId(proj.id);
    setCategoryTag(proj.category_tag);
    setTitle(proj.title);
    setDescId(proj.description_id);
    setDescEn(proj.description_en);
    setTechStackText(proj.tech_stack.join(', '));
    setLiveDemoUrl(proj.live_demo_url);
    setRepoUrl(proj.repo_url);
    setIsPublished(proj.is_published);
    setDisplayOrder(proj.display_order);
    setCoverFile(undefined);
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      setPreviewObjectUrl('');
    }
    setExistingCoverPath(proj.cover_image_path);
  };

  const handleCoverSelect = (file?: File) => {
    if (!file) return;
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
    }
    setCoverFile(file);
    setPreviewObjectUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !categoryTag.trim()) return;
    setSubmitting(true);
    const techArray = techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      if (editingId) {
        await updateProject(editingId, {
          category_tag: categoryTag.trim(),
          title: title.trim(),
          description_id: descId.trim(),
          description_en: descEn.trim(),
          tech_stack: techArray,
          live_demo_url: liveDemoUrl.trim(),
          repo_url: repoUrl.trim(),
          is_published: isPublished,
          display_order: Number(displayOrder) || 0,
          coverFile,
        });
        onNotify('Proyek berhasil diperbarui.');
      } else {
        await createProject({
          category_tag: categoryTag.trim(),
          title: title.trim(),
          description_id: descId.trim(),
          description_en: descEn.trim(),
          tech_stack: techArray,
          live_demo_url: liveDemoUrl.trim(),
          repo_url: repoUrl.trim(),
          is_published: isPublished,
          display_order: Number(displayOrder) || portfolio.projects.length + 1,
          coverFile,
          fallbackCoverPath: '/assets/project-ecommerce.jpg',
        });
        onNotify('Proyek baru berhasil ditambahkan.');
      }
      resetForm();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menyimpan proyek.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-800 bg-[#0e1523] p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-white">
            {editingId ? 'Edit Proyek Unggulan' : 'Tambah Proyek Unggulan'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              <span>Batal</span>
            </button>
          )}
        </div>

        {/* Direct Cover Upload Only */}
        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">
            Cover Proyek (Direct Upload — Auto WebP)
          </label>
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            <div className="aspect-[16/9] w-full overflow-hidden">
              {previewObjectUrl ? (
                <img
                  src={previewObjectUrl}
                  alt="Cover preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ResolvedImage
                  srcPath={existingCoverPath}
                  fallbackPath="/assets/project-ecommerce.jpg"
                  alt="Cover preview"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <label className="flex cursor-pointer items-center justify-center gap-2 border-t border-slate-800 bg-slate-900/80 px-4 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/15">
              <ImagePlus className="h-4 w-4" />
              <span>{coverFile ? coverFile.name : 'Pilih Gambar Cover dari Perangkat'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleCoverSelect(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Judul Proyek</label>
            <input
              type="text"
              required
              placeholder="NexusCommerce CMS"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Kategori</label>
            <input
              type="text"
              required
              placeholder="Web Development"
              value={categoryTag}
              onChange={(e) => setCategoryTag(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">
            Tech Stack (pisahkan koma)
          </label>
          <input
            type="text"
            placeholder="React, TypeScript, Tailwind CSS, PostgreSQL"
            value={techStackText}
            onChange={(e) => setTechStackText(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">Deskripsi (Indonesia)</label>
          <textarea
            rows={3}
            required
            value={descId}
            onChange={(e) => setDescId(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">Deskripsi (English)</label>
          <textarea
            rows={3}
            required
            value={descEn}
            onChange={(e) => setDescEn(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">URL Live Demo</label>
            <input
              type="url"
              placeholder="https://..."
              value={liveDemoUrl}
              onChange={(e) => setLiveDemoUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">URL GitHub Repo</label>
            <input
              type="url"
              placeholder="https://github.com/..."
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-200">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
            <span>Status: {isPublished ? 'Published (Publik)' : 'Draft (Disembunyikan)'}</span>
          </label>
          <input
            type="number"
            min={0}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Number(e.target.value))}
            title="Display Order"
            className="w-16 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-center text-xs text-white"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-sky-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          <span>{submitting ? 'Menyimpan...' : editingId ? 'Simpan Proyek' : 'Tambah Proyek'}</span>
        </button>
      </form>

      {/* List */}
      <div className="space-y-3 lg:col-span-7">
        {portfolio.projects.map((proj) => (
          <div
            key={proj.id}
            className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-[#0e1523] p-4 sm:flex-row sm:items-center"
          >
            <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 sm:w-40">
              <ResolvedImage
                srcPath={proj.cover_image_path}
                fallbackPath="/assets/project-ecommerce.jpg"
                alt={proj.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  {proj.category_tag}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    proj.is_published
                      ? 'border-sky-500/30 bg-sky-500/10 text-sky-300'
                      : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                  }`}
                >
                  {proj.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  {proj.is_published ? 'Published' : 'Draft'}
                </span>
              </div>
              <h4 className="truncate font-display text-base font-bold text-white">{proj.title}</h4>
              <p className="line-clamp-2 text-xs text-slate-400">{proj.description_id}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:flex-col">
              <button
                type="button"
                onClick={() => startEdit(proj)}
                className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteProject(proj.id);
                  onNotify('Proyek & aset cover terkait dihapus.');
                }}
                className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
