import React, { useEffect, useState } from 'react';
import { Award, Eye, EyeOff, ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import type { Certificate } from '../../types/portfolio';
import { isPdfFile } from '../../utils/pdfRenderer';
import { ResolvedImage } from '../common/ResolvedImage';
import type { ConfirmRequest } from './ActionConfirmModal';

interface CertificatesPanelProps {
  onNotify: (msg: string) => void;
  onConfirmAction: (req: ConfirmRequest) => void;
}

export const CertificatesPanel: React.FC<CertificatesPanelProps> = ({
  onNotify,
  onConfirmAction,
}) => {
  const { portfolio, createCertificate, updateCertificate, deleteCertificate } = usePortfolio();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [issueYear, setIssueYear] = useState('');
  const [expiryYear, setExpiryYear] = useState('');
  const [score, setScore] = useState('');
  const [showImage, setShowImage] = useState(true);
  const [displayOrder, setDisplayOrder] = useState(portfolio.certificates.length + 1);
  const [imageFile, setImageFile] = useState<File | undefined>(undefined);
  const [previewUrl, setPreviewUrl] = useState('');
  const [existingImagePath, setExistingImagePath] = useState('');
  const [removeExistingImage, setRemoveExistingImage] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setIssuer('');
    setIssueYear('');
    setExpiryYear('');
    setScore('');
    setShowImage(true);
    setDisplayOrder(portfolio.certificates.length + 1);
    setImageFile(undefined);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
    }
    setExistingImagePath('');
    setRemoveExistingImage(false);
  };

  const startEdit = (cert: Certificate) => {
    setEditingId(cert.id);
    setTitle(cert.title);
    setIssuer(cert.issuer);
    setIssueYear(cert.issue_year);
    setExpiryYear(cert.expiry_year || '');
    setScore(cert.score || '');
    setShowImage(cert.show_image);
    setDisplayOrder(cert.display_order);
    setImageFile(undefined);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
    }
    setExistingImagePath(cert.image_path || '');
    setRemoveExistingImage(false);
  };

  const handleImageSelect = (file?: File) => {
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setRemoveExistingImage(false);
  };

  const handleClearImage = () => {
    setImageFile(undefined);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
    }
    setExistingImagePath('');
    setRemoveExistingImage(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !issuer.trim() || !issueYear.trim()) return;

    const isEditing = Boolean(editingId);
    onConfirmAction({
      title: isEditing ? 'Konfirmasi Perubahan Sertifikat' : 'Konfirmasi Tambah Sertifikat',
      description: isEditing
        ? `Apakah Anda yakin ingin menyimpan perubahan pada sertifikat "${title.trim()}"?`
        : `Apakah Anda yakin ingin menambahkan sertifikat baru "${title.trim()}"?`,
      confirmText: isEditing ? 'Ya, Simpan Perubahan' : 'Ya, Tambahkan Data',
      onConfirm: async () => {
        try {
          if (editingId) {
            await updateCertificate(editingId, {
              title: title.trim(),
              issuer: issuer.trim(),
              issue_year: issueYear.trim(),
              expiry_year: expiryYear.trim(),
              score: score.trim(),
              show_image: showImage,
              display_order: Number(displayOrder) || 0,
              imageFile,
              removeImage: removeExistingImage && !imageFile,
            });
            onNotify(`Data sertifikat "${title.trim()}" berhasil diubah.`);
          } else {
            await createCertificate({
              title: title.trim(),
              issuer: issuer.trim(),
              issue_year: issueYear.trim(),
              expiry_year: expiryYear.trim(),
              score: score.trim(),
              show_image: showImage,
              display_order: Number(displayOrder) || portfolio.certificates.length + 1,
              imageFile,
            });
            onNotify(`Sertifikat baru "${title.trim()}" berhasil ditambahkan.`);
          }
          resetForm();
        } catch (err) {
          onNotify(err instanceof Error ? err.message : 'Gagal menyimpan data sertifikat.');
        }
      },
    });
  };

  const handleQuickToggleShowImage = (cert: Certificate) => {
    const nextShow = !cert.show_image;
    onConfirmAction({
      title: nextShow ? 'Tampilkan Gambar Sertifikat?' : 'Sembunyikan Gambar Sertifikat?',
      description: nextShow
        ? `Gambar sertifikat "${cert.title}" akan ditampilkan pada halaman utama portofolio.`
        : `Gambar sertifikat "${cert.title}" akan disembunyikan dari halaman utama (informasi teks tetap tampil).`,
      confirmText: nextShow ? 'Ya, Tampilkan' : 'Ya, Sembunyikan',
      onConfirm: async () => {
        try {
          await updateCertificate(cert.id, { show_image: nextShow });
          onNotify(
            nextShow
              ? `Gambar sertifikat "${cert.title}" kini ditampilkan di halaman utama.`
              : `Gambar sertifikat "${cert.title}" kini disembunyikan dari halaman utama.`
          );
        } catch (err) {
          onNotify(err instanceof Error ? err.message : 'Gagal mengubah status tampil gambar.');
        }
      },
    });
  };

  const hasVisiblePreview = Boolean(previewUrl || (existingImagePath && !removeExistingImage));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-800 bg-[#0e1523] p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-white">
            {editingId ? 'Edit Sertifikat' : 'Tambah Sertifikat'}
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

        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">
            Nama Sertifikat <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="Google IT Support Professional Certificate"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">
            Penerbit / Dari Mana <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="Dicoding Indonesia / Google / Coursera"
            value={issuer}
            onChange={(e) => setIssuer(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">
              Tahun Diterbitkan <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="2024"
              value={issueYear}
              onChange={(e) => setIssueYear(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">
              Akhir Sertifikat <span className="text-slate-500">(Opsional)</span>
            </label>
            <input
              type="text"
              placeholder="Kosongkan jika seumur hidup"
              value={expiryYear}
              onChange={(e) => setExpiryYear(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block font-mono text-xs text-slate-300">
              Score / Nilai <span className="text-slate-500">(Opsional)</span>
            </label>
            <input
              type="text"
              placeholder="Mis. 98/100, 95%, Passed"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Urutan</label>
            <input
              type="number"
              min={0}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Certificate Image / PDF Upload (Optional) */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="font-mono text-xs text-slate-300">
              File Sertifikat <span className="text-slate-500">(Gambar / PDF • Opsional)</span>
            </label>
            {hasVisiblePreview && (
              <button
                type="button"
                onClick={handleClearImage}
                className="font-mono text-[11px] text-rose-400 hover:text-rose-300"
              >
                Hapus File
              </button>
            )}
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            {hasVisiblePreview ? (
              <div className="aspect-[16/10] w-full overflow-hidden">
                {previewUrl ? (
                  <ResolvedImage
                    srcPath={previewUrl}
                    isPdfHint={isPdfFile(imageFile)}
                    alt="Preview sertifikat"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ResolvedImage
                    srcPath={existingImagePath}
                    fallbackPath=""
                    alt="Preview sertifikat"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center text-slate-500">
                <Award className="mb-2 h-7 w-7 opacity-60" />
                <p className="text-xs">Belum ada gambar atau file PDF dipilih (opsional)</p>
              </div>
            )}
            <label className="flex cursor-pointer items-center justify-center gap-2 border-t border-slate-800 bg-slate-900/80 px-4 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/15">
              <ImagePlus className="h-4 w-4" />
              <span>{imageFile ? imageFile.name : 'Pilih Gambar / File PDF Sertifikat'}</span>
              <input
                type="file"
                accept="image/*,application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  handleImageSelect(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>

        {/* Toggle visibility on main page */}
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
          <div className="space-y-0.5">
            <span className="block text-xs font-semibold text-slate-200">
              Tampilkan Gambar di Halaman Utama
            </span>
            <span className="block text-[11px] text-slate-400">
              {showImage
                ? 'Gambar akan ditampilkan pada kartu sertifikat publik.'
                : 'Hanya informasi teks yang ditampilkan, gambar disembunyikan.'}
            </span>
          </div>
          <input
            type="checkbox"
            checked={showImage}
            onChange={(e) => setShowImage(e.target.checked)}
            className="h-4 w-4 shrink-0 accent-emerald-500"
          />
        </label>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-sky-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          <span>{editingId ? 'Simpan Sertifikat' : 'Tambah Sertifikat'}</span>
        </button>
      </form>

      {/* List */}
      <div className="space-y-3 lg:col-span-7">
        {portfolio.certificates.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-[#0e1523]/50 py-16 text-center text-slate-400">
            <Award className="mb-3 h-8 w-8 text-slate-500" />
            <p className="text-sm">Belum ada data sertifikat.</p>
          </div>
        ) : (
          portfolio.certificates.map((cert) => (
            <div
              key={cert.id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-[#0e1523] p-4 sm:flex-row sm:items-center"
            >
              {cert.image_path ? (
                <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 sm:w-36">
                  <ResolvedImage
                    srcPath={cert.image_path}
                    fallbackPath="/assets/project-ecommerce.jpg"
                    alt={cert.title}
                    className={`h-full w-full object-cover ${cert.show_image ? '' : 'opacity-40 grayscale'}`}
                  />
                  <span
                    className={`absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold backdrop-blur-md ${
                      cert.show_image
                        ? 'bg-emerald-500/85 text-slate-950'
                        : 'bg-slate-900/90 text-slate-300'
                    }`}
                  >
                    {cert.show_image ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    {cert.show_image ? 'Tampil' : 'Disembunyikan'}
                  </span>
                </div>
              ) : (
                <div className="flex aspect-[16/10] w-full shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-950/70 text-slate-500 sm:w-36">
                  <Award className="h-7 w-7 opacity-60" />
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sky-300">
                    {cert.issuer}
                  </span>
                  <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
                    {cert.expiry_year ? `${cert.issue_year} — ${cert.expiry_year}` : cert.issue_year}
                  </span>
                  {cert.score && (
                    <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
                      Score: {cert.score}
                    </span>
                  )}
                </div>
                <h4 className="font-display text-base font-bold text-white">{cert.title}</h4>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col">
                {cert.image_path && (
                  <button
                    type="button"
                    onClick={() => handleQuickToggleShowImage(cert)}
                    className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-400"
                  >
                    {cert.show_image ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{cert.show_image ? 'Sembunyikan' : 'Tampilkan'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startEdit(cert)}
                  className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onConfirmAction({
                      title: 'Hapus Sertifikat?',
                      description: `Apakah Anda yakin ingin menghapus sertifikat "${cert.title}"? Data yang dihapus tidak dapat dikembalikan.`,
                      confirmText: 'Ya, Hapus',
                      variant: 'rose',
                      onConfirm: async () => {
                        await deleteCertificate(cert.id);
                        onNotify(`Sertifikat "${cert.title}" berhasil dihapus.`);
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
          ))
        )}
      </div>
    </div>
  );
};
