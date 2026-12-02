import React, { useState } from 'react';
import { Briefcase, Calendar, Pencil, Plus, Trash2, Users, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import type { ExperienceType, WorkExperience } from '../../types/portfolio';
import type { ConfirmRequest } from './ActionConfirmModal';

interface ExperiencesPanelProps {
  onNotify: (msg: string) => void;
  onConfirmAction: (req: ConfirmRequest) => void;
}

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.replace(/^[-•▸*]\s*/, '').trim())
    .filter(Boolean);
}

export const ExperiencesPanel: React.FC<ExperiencesPanelProps> = ({
  onNotify,
  onConfirmAction,
}) => {
  const { portfolio, createExperience, updateExperience, deleteExperience } = usePortfolio();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [experienceType, setExperienceType] = useState<ExperienceType>('work');
  const [positionTitle, setPositionTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [periodId, setPeriodId] = useState('');
  const [periodEn, setPeriodEn] = useState('');
  const [descId, setDescId] = useState('');
  const [descEn, setDescEn] = useState('');
  const [pointsIdText, setPointsIdText] = useState('');
  const [pointsEnText, setPointsEnText] = useState('');
  const [displayOrder, setDisplayOrder] = useState(portfolio.experiences.length + 1);

  const resetForm = () => {
    setEditingId(null);
    setExperienceType('work');
    setPositionTitle('');
    setCompanyName('');
    setPeriodId('');
    setPeriodEn('');
    setDescId('');
    setDescEn('');
    setPointsIdText('');
    setPointsEnText('');
    setDisplayOrder(portfolio.experiences.length + 1);
  };

  const startEdit = (exp: WorkExperience) => {
    setEditingId(exp.id);
    setExperienceType(exp.experience_type === 'organization' ? 'organization' : 'work');
    setPositionTitle(exp.position_title);
    setCompanyName(exp.company_name);
    setPeriodId(exp.period_label_id);
    setPeriodEn(exp.period_label_en);
    setDescId(exp.description_id);
    setDescEn(exp.description_en);
    setPointsIdText((exp.role_points_id || []).join('\n'));
    setPointsEnText((exp.role_points_en || []).join('\n'));
    setDisplayOrder(exp.display_order);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!positionTitle.trim() || !companyName.trim()) return;

    const rolePointsId = linesToArray(pointsIdText);
    const rolePointsEn = linesToArray(pointsEnText);
    const isEditing = Boolean(editingId);
    const typeLabel = experienceType === 'organization' ? 'pengalaman organisasi' : 'pengalaman kerja';

    onConfirmAction({
      title: isEditing ? 'Konfirmasi Perubahan Pengalaman' : 'Konfirmasi Tambah Pengalaman',
      description: isEditing
        ? `Apakah Anda yakin ingin menyimpan perubahan pada ${typeLabel} "${positionTitle.trim()} — ${companyName.trim()}"?`
        : `Apakah Anda yakin ingin menambahkan ${typeLabel} baru "${positionTitle.trim()} — ${companyName.trim()}"?`,
      confirmText: isEditing ? 'Ya, Simpan Perubahan' : 'Ya, Tambahkan Data',
      onConfirm: async () => {
        try {
          if (editingId) {
            await updateExperience(editingId, {
              experience_type: experienceType,
              position_title: positionTitle.trim(),
              company_name: companyName.trim(),
              period_label_id: periodId.trim(),
              period_label_en: periodEn.trim(),
              description_id: descId.trim(),
              description_en: descEn.trim(),
              role_points_id: rolePointsId,
              role_points_en: rolePointsEn,
              display_order: Number(displayOrder) || 0,
            });
            onNotify(`Data ${typeLabel} "${positionTitle.trim()}" berhasil diubah.`);
          } else {
            await createExperience({
              experience_type: experienceType,
              position_title: positionTitle.trim(),
              company_name: companyName.trim(),
              period_label_id: periodId.trim(),
              period_label_en: periodEn.trim(),
              description_id: descId.trim(),
              description_en: descEn.trim(),
              role_points_id: rolePointsId,
              role_points_en: rolePointsEn,
              display_order: Number(displayOrder) || portfolio.experiences.length + 1,
            });
            onNotify(`Data ${typeLabel} baru "${positionTitle.trim()}" berhasil ditambahkan.`);
          }
          resetForm();
        } catch (err) {
          onNotify(err instanceof Error ? err.message : 'Gagal menyimpan data pengalaman.');
        }
      },
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-800 bg-[#0e1523] p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-white">
            {editingId ? 'Edit Pengalaman' : 'Tambah Pengalaman Kerja / Organisasi'}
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

        {/* Tipe Pengalaman */}
        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">Kategori Pengalaman</label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setExperienceType('work')}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                experienceType === 'work'
                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
              }`}
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>Pengalaman Kerja</span>
            </button>
            <button
              type="button"
              onClick={() => setExperienceType('organization')}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                experienceType === 'organization'
                  ? 'border-violet-500/60 bg-violet-500/15 text-violet-300'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Organisasi</span>
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">Jabatan / Posisi</label>
          <input
            type="text"
            required
            placeholder={
              experienceType === 'organization'
                ? 'Kepala Divisi Teknologi & Riset'
                : 'Full-Stack Web Developer'
            }
            value={positionTitle}
            onChange={(e) => setPositionTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block font-mono text-xs text-slate-300">
              {experienceType === 'organization' ? 'Nama Organisasi' : 'Nama Perusahaan'}
            </label>
            <input
              type="text"
              required
              placeholder={
                experienceType === 'organization'
                  ? 'Himpunan Mahasiswa Informatika'
                  : 'PT Teknologi Digital'
              }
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
          <label className="mb-1.5 block font-mono text-xs text-slate-300">
            Deskripsi Singkat (Indonesia)
          </label>
          <textarea
            rows={2}
            required
            placeholder="Ringkasan singkat peran atau tanggung jawab utama..."
            value={descId}
            onChange={(e) => setDescId(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">
            Deskripsi Singkat (English)
          </label>
          <textarea
            rows={2}
            required
            placeholder="Brief summary of role or primary responsibilities..."
            value={descEn}
            onChange={(e) => setDescEn(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">
            Detail Peran / Poin-poin (Indonesia){' '}
            <span className="text-slate-500">(1 poin per baris)</span>
          </label>
          <textarea
            rows={3}
            placeholder={'Membangun API RESTful dengan Node.js\nMengelola SLA troubleshooting perangkat'}
            value={pointsIdText}
            onChange={(e) => setPointsIdText(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">
            Detail Peran / Poin-poin (English){' '}
            <span className="text-slate-500">(1 point per line)</span>
          </label>
          <textarea
            rows={3}
            placeholder={'Built RESTful APIs with Node.js\nMaintained workstation SLA troubleshooting'}
            value={pointsEnText}
            onChange={(e) => setPointsEnText(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500"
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
        {portfolio.experiences.map((exp) => {
          const isOrg = exp.experience_type === 'organization';
          return (
            <div
              key={exp.id}
              className="space-y-3 rounded-2xl border border-slate-800 bg-[#0e1523] p-5"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                        isOrg
                          ? 'border-violet-500/35 bg-violet-500/10 text-violet-300'
                          : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                      }`}
                    >
                      {isOrg ? <Users className="h-3 w-3" /> : <Briefcase className="h-3 w-3" />}
                      {isOrg ? 'Organisasi' : 'Kerja'}
                    </span>
                    <h4 className="font-display text-base font-bold text-white">
                      {exp.position_title}
                    </h4>
                  </div>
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
                    onClick={() =>
                      onConfirmAction({
                        title: 'Hapus Pengalaman?',
                        description: `Apakah Anda yakin ingin menghapus pengalaman "${exp.position_title} — ${exp.company_name}"?`,
                        confirmText: 'Ya, Hapus',
                        variant: 'rose',
                        onConfirm: async () => {
                          await deleteExperience(exp.id);
                          onNotify(`Pengalaman "${exp.position_title}" berhasil dihapus.`);
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-300">{exp.description_id}</p>

              {exp.role_points_id && exp.role_points_id.length > 0 && (
                <ul className="space-y-1 border-t border-slate-800/80 pt-2.5 text-xs text-slate-400">
                  {exp.role_points_id.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-0.5 text-emerald-400">▸</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
