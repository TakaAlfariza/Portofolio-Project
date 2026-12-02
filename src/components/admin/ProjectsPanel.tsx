import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, ImagePlus, Images, Pencil, Plus, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import type { Project } from '../../types/portfolio';
import { isPdfFile } from '../../utils/pdfRenderer';
import { ResolvedImage } from '../common/ResolvedImage';
import type { ConfirmRequest } from './ActionConfirmModal';

interface ProjectsPanelProps {
  onNotify: (msg: string) => void;
  onConfirmAction: (req: ConfirmRequest) => void;
}

export const ProjectsPanel: React.FC<ProjectsPanelProps> = ({
  onNotify,
  onConfirmAction,
}) => {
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

  // Gallery / highlight slider images
  const [existingGalleryImages, setExistingGalleryImages] = useState<string[]>([]);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [galleryPreviewUrls, setGalleryPreviewUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl);
      }
    };
  }, [previewObjectUrl]);

  useEffect(() => {
    return () => {
      galleryPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [galleryPreviewUrls]);

  const clearGalleryPreviews = () => {
    galleryPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    setGalleryPreviewUrls([]);
  };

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
    setExistingGalleryImages([]);
    setGalleryFiles([]);
    clearGalleryPreviews();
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
    setExistingGalleryImages(Array.isArray(proj.gallery_images) ? proj.gallery_images : []);
    setGalleryFiles([]);
    clearGalleryPreviews();
  };

  const handleCoverSelect = (file?: File) => {
    if (!file) return;
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
    }
    setCoverFile(file);
    setPreviewObjectUrl(URL.createObjectURL(file));
  };

  const handleAddGalleryFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const picked = Array.from(fileList);
    const urls = picked.map((f) => URL.createObjectURL(f));
    setGalleryFiles((prev) => [...prev, ...picked]);
    setGalleryPreviewUrls((prev) => [...prev, ...urls]);
  };

  const handleRemoveExistingGallery = (index: number) => {
    setExistingGalleryImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveQueuedGallery = (index: number) => {
    URL.revokeObjectURL(galleryPreviewUrls[index]);
    setGalleryFiles((prev) => prev.filter((_, i) => i !== index));
    setGalleryPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !categoryTag.trim()) return;
    const techArray = techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const isEditing = Boolean(editingId);
    onConfirmAction({
      title: isEditing ? 'Konfirmasi Perubahan Proyek' : 'Konfirmasi Tambah Proyek',
      description: isEditing
        ? `Apakah Anda yakin ingin menyimpan perubahan pada proyek "${title.trim()}"?`
        : `Apakah Anda yakin ingin menambahkan proyek baru "${title.trim()}"?`,
      confirmText: isEditing ? 'Ya, Simpan Perubahan' : 'Ya, Tambahkan Data',
      onConfirm: async () => {
        setSubmitting(true);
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
              gallery_images: existingGalleryImages,
              galleryFiles,
            });
            onNotify(`Proyek "${title.trim()}" berhasil diubah.`);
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
              galleryFiles,
            });
            onNotify(`Proyek baru "${title.trim()}" berhasil ditambahkan.`);
          }
          resetForm();
        } catch (err) {
          onNotify(err instanceof Error ? err.message : 'Gagal menyimpan proyek.');
        } finally {
          setSubmitting(false);
        }
      },
    });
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
                <ResolvedImage
                  srcPath={previewObjectUrl}
                  isPdfHint={isPdfFile(coverFile)}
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
              <span>{coverFile ? coverFile.name : 'Pilih Cover (Gambar / PDF) dari Perangkat'}</span>
              <input
                type="file"
                accept="image/*,application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  handleCoverSelect(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>

        {/* Highlight Slider / Gallery Images */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="font-mono text-xs text-slate-300">
              Gambar Highlight Slider <span className="text-slate-500">(Bisa Banyak Gambar)</span>
            </label>
            <span className="font-mono text-[11px] text-sky-400">
              {existingGalleryImages.length + galleryFiles.length} foto tambahan
            </span>
          </div>

          <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            {(existingGalleryImages.length > 0 || galleryPreviewUrls.length > 0) && (
              <div className="grid grid-cols-3 gap-2">
                {existingGalleryImages.map((imgPath, idx) => (
                  <div
                    key={`existing-${idx}-${imgPath}`}
                    className="group relative aspect-[16/10] overflow-hidden rounded-lg border border-slate-700 bg-slate-900"
                  >
                    <ResolvedImage
                      srcPath={imgPath}
                      fallbackPath="/assets/project-ecommerce.jpg"
                      alt={`Highlight ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveExistingGallery(idx)}
                      aria-label="Hapus gambar highlight"
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600/90 text-white shadow transition hover:bg-rose-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {galleryPreviewUrls.map((url, idx) => (
                  <div
                    key={`new-${idx}-${url}`}
                    className="group relative aspect-[16/10] overflow-hidden rounded-lg border border-emerald-500/50 bg-slate-900"
                  >
                    <ResolvedImage
                      srcPath={url}
                      isPdfHint={isPdfFile(galleryFiles[idx])}
                      alt={`Baru ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveQueuedGallery(idx)}
                      aria-label="Batal unggah gambar"
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600/90 text-white shadow transition hover:bg-rose-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-700 bg-slate-900/70 px-3 py-2 text-xs font-semibold text-sky-300 transition hover:border-sky-500/50 hover:bg-sky-500/10">
              <Images className="h-4 w-4" />
              <span>Tambah Gambar / PDF Highlight (Untuk Slider Detail)</span>
              <input
                type="file"
                accept="image/*,application/pdf,.pdf"
                multiple
                className="hidden"
                onChange={(e) => {
                  handleAddGalleryFiles(e.target.files);
                  e.target.value = '';
                }}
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
        {portfolio.projects.map((proj) => {
          const totalSlides = 1 + (proj.gallery_images?.length || 0);
          return (
            <div
              key={proj.id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-[#0e1523] p-4 sm:flex-row sm:items-center"
            >
              <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 sm:w-40">
                <ResolvedImage
                  srcPath={proj.cover_image_path}
                  fallbackPath="/assets/project-ecommerce.jpg"
                  alt={proj.title}
                  className="h-full w-full object-cover"
                />
                {totalSlides > 1 && (
                  <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-md bg-slate-950/85 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300 backdrop-blur-md">
                    <Images className="h-3 w-3" />
                    {totalSlides}
                  </span>
                )}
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
                  onClick={() =>
                    onConfirmAction({
                      title: 'Hapus Proyek?',
                      description: `Apakah Anda yakin ingin menghapus proyek "${proj.title}" beserta seluruh aset cover dan gambar slider-nya?`,
                      confirmText: 'Ya, Hapus',
                      variant: 'rose',
                      onConfirm: async () => {
                        await deleteProject(proj.id);
                        onNotify(`Proyek "${proj.title}" & aset terkait berhasil dihapus.`);
                      },
                    })
                  }
                  className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
