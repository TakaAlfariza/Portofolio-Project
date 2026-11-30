import React, { useState } from 'react';
import { Calendar, Pencil, Plus, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import type { WorkExperience } from '../../types/portfolio';

interface ExperiencesPanelProps {
  onNotify: (msg: string) => void;
}

export const ExperiencesPanel: React.FC<ExperiencesPanelProps> = ({ onNotify }) => {
  const { portfolio, createExperience, updateExperience, deleteExperience } = usePortfolio();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [positionTitle, setPositionTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [periodId, setPeriodId] = useState('');
  const [periodEn, setPeriodEn] = useState('');
  const [descId, setDescId] = useState('');
  const [descEn, setDescEn] = useState('');
  const [displayOrder, setDisplayOrder] = useState(portfolio.experiences.length + 1);

  const resetForm = () => {
    setEditingId(null);
    setPositionTitle('');
    setCompanyName('');
    setPeriodId('');
    setPeriodEn('');
    setDescId('');
    setDescEn('');
    setDisplayOrder(portfolio.experiences.length + 1);
  };

  const startEdit = (exp: WorkExperience) => {
    setEditingId(exp.id);
    setPositionTitle(exp.position_title);
    setCompanyName(exp.company_name);
    setPeriodId(exp.period_label_id);
    setPeriodEn(exp.period_label_en);
    setDescId(exp.description_id);
    setDescEn(exp.description_en);
    setDisplayOrder(exp.display_order);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!positionTitle.trim() || !companyName.trim()) return;

    try {
      if (editingId) {
        await updateExperience(editingId, {
          position_title: positionTitle.trim(),
          company_name: companyName.trim(),
          period_label_id: periodId.trim(),
          period_label_en: periodEn.trim(),
          description_id: descId.trim(),
          description_en: descEn.trim(),
          display_order: Number(displayOrder) || 0,
        });
        onNotify('Pengalaman kerja diperbarui.');
      } else {
        await createExperience({
          position_title: positionTitle.trim(),
          company_name: companyName.trim(),
          period_label_id: periodId.trim(),
          period_label_en: periodEn.trim(),
          description_id: descId.trim(),
          description_en: descEn.trim(),
          display_order: Number(displayOrder) || portfolio.experiences.length + 1,
        });
        onNotify('Pengalaman kerja baru ditambahkan.');
      }
      resetForm();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menyimpan pengalaman kerja.');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-800 bg-[#0e1523] p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-white">
            {editingId ? 'Edit Pengalaman Kerja' : 'Tambah Pengalaman Kerja'}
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
          <label className="mb-1.5 block font-mono text-xs text-slate-300">Jabatan / Posisi</label>
          <input
            type="text"
            required
            placeholder="Full-Stack Web Developer"
            value={positionTitle}
            onChange={(e) => setPositionTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Nama Perusahaan</label>
            <input
              type="text"
              required
              placeholder="PT Teknologi Digital"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Urutan</label>
            <input
              type="number"
              min={0}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Periode (ID)</label>
            <input
              type="text"
              required
              placeholder="Jan 2024 — Sekarang"
              value={periodId}
              onChange={(e) => setPeriodId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Periode (EN)</label>
            <input
              type="text"
              required
              placeholder="Jan 2024 — Present"
              value={periodEn}
              onChange={(e) => setPeriodEn(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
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

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-sky-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          <span>{editingId ? 'Simpan Pengalaman' : 'Tambah Pengalaman'}</span>
        </button>
      </form>

      <div className="space-y-3 lg:col-span-7">
        {portfolio.experiences.map((exp) => (
          <div
            key={exp.id}
            className="space-y-3 rounded-2xl border border-slate-800 bg-[#0e1523] p-5"
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <h4 className="font-display text-base font-bold text-white">
                  {exp.position_title}
                </h4>
                <p className="text-sm font-medium text-sky-400">{exp.company_name}</p>
                <div className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-slate-400">
                  <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                  <span>
                    {exp.period_label_id} | {exp.period_label_en}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(exp)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteExperience(exp.id);
                    onNotify('Pengalaman kerja dihapus.');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">{exp.description_id}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
