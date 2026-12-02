import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import type { AccentColor, SkillCategory } from '../../types/portfolio';
import { ACCENT_STYLE_MAP, renderDynamicIcon } from '../../utils/iconRegistry';
import type { ConfirmRequest } from './ActionConfirmModal';
import { IconPicker } from './IconPicker';

interface SkillsPanelProps {
  onNotify: (msg: string) => void;
  onConfirmAction: (req: ConfirmRequest) => void;
}

const ACCENT_COLORS: AccentColor[] = ['emerald', 'sky', 'cyan', 'indigo', 'violet', 'amber'];

export const SkillsPanel: React.FC<SkillsPanelProps> = ({ onNotify, onConfirmAction }) => {
  const { portfolio, createSkillCategory, updateSkillCategory, deleteSkillCategory } =
    usePortfolio();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameId, setNameId] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [iconName, setIconName] = useState('layers');
  const [accentColor, setAccentColor] = useState<AccentColor>('emerald');
  const [displayOrder, setDisplayOrder] = useState(portfolio.skillCategories.length + 1);
  const [skillsText, setSkillsText] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setNameId('');
    setNameEn('');
    setIconName('layers');
    setAccentColor('emerald');
    setDisplayOrder(portfolio.skillCategories.length + 1);
    setSkillsText('');
  };

  const startEdit = (cat: SkillCategory) => {
    setEditingId(cat.id);
    setNameId(cat.category_name_id);
    setNameEn(cat.category_name_en);
    setIconName(cat.icon_name);
    setAccentColor(cat.accent_color);
    setDisplayOrder(cat.display_order);
    setSkillsText(cat.skills.map((s) => s.skill_name).join(', '));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameId.trim() || !nameEn.trim()) return;
    const skillNames = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const isEditing = Boolean(editingId);
    onConfirmAction({
      title: isEditing ? 'Konfirmasi Perubahan Kategori Skill' : 'Konfirmasi Tambah Kategori Skill',
      description: isEditing
        ? `Apakah Anda yakin ingin menyimpan perubahan pada kategori "${nameId.trim()}"?`
        : `Apakah Anda yakin ingin menambahkan kategori skill baru "${nameId.trim()}"?`,
      confirmText: isEditing ? 'Ya, Simpan Perubahan' : 'Ya, Tambahkan Data',
      onConfirm: async () => {
        try {
          if (editingId) {
            await updateSkillCategory(editingId, {
              category_name_id: nameId.trim(),
              category_name_en: nameEn.trim(),
              icon_name: iconName,
              accent_color: accentColor,
              display_order: Number(displayOrder) || 0,
              skillNames,
            });
            onNotify(`Kategori skill "${nameId.trim()}" berhasil diubah.`);
          } else {
            await createSkillCategory({
              category_name_id: nameId.trim(),
              category_name_en: nameEn.trim(),
              icon_name: iconName,
              accent_color: accentColor,
              display_order: Number(displayOrder) || portfolio.skillCategories.length + 1,
              skillNames,
            });
            onNotify(`Kategori skill baru "${nameId.trim()}" berhasil ditambahkan.`);
          }
          resetForm();
        } catch (err) {
          onNotify(err instanceof Error ? err.message : 'Gagal menyimpan kategori skill.');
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
            {editingId ? 'Edit Kategori Technical Skill' : 'Tambah Kategori Technical Skill'}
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Nama Kategori (ID)</label>
            <input
              type="text"
              required
              placeholder="Frontend Development"
              value={nameId}
              onChange={(e) => setNameId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Nama Kategori (EN)</label>
            <input
              type="text"
              required
              placeholder="Frontend Development"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">
            Daftar Skill (pisahkan dengan koma)
          </label>
          <textarea
            rows={3}
            placeholder="React 18+, TypeScript, Next.js, Tailwind CSS"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Warna Aksen</label>
            <select
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value as AccentColor)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            >
              {ACCENT_COLORS.map((color) => (
                <option key={color} value={color}>
                  {color}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-300">Display Order</label>
            <input
              type="number"
              min={0}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block font-mono text-xs text-slate-300">Icon Picker</label>
          <IconPicker value={iconName} onChange={setIconName} />
        </div>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-sky-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          <span>{editingId ? 'Simpan Kategori' : 'Tambah Kategori'}</span>
        </button>
      </form>

      {/* List */}
      <div className="space-y-3 lg:col-span-7">
        {portfolio.skillCategories.map((cat) => {
          const style = ACCENT_STYLE_MAP[cat.accent_color] || ACCENT_STYLE_MAP.emerald;
          return (
            <div
              key={cat.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0e1523] p-5 sm:flex-row sm:items-start"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${style.iconBg}`}>
                    {renderDynamicIcon(cat.icon_name, 'h-4 w-4')}
                  </div>
                  <div>
                    <h4 className="font-display text-sm font-bold text-white">
                      {cat.category_name_id} / <span className="text-slate-400">{cat.category_name_en}</span>
                    </h4>
                    <span className="font-mono text-[11px] text-slate-500">
                      Order #{cat.display_order} • {cat.skills.length} items
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cat.skills.map((sk) => (
                    <span
                      key={sk.id}
                      className={`rounded-md border px-2 py-0.5 font-mono text-[11px] ${style.badge}`}
                    >
                      {sk.skill_name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onConfirmAction({
                      title: 'Hapus Kategori Skill?',
                      description: `Apakah Anda yakin ingin menghapus kategori "${cat.category_name_id}" beserta seluruh item di dalamnya?`,
                      confirmText: 'Ya, Hapus',
                      variant: 'rose',
                      onConfirm: async () => {
                        await deleteSkillCategory(cat.id);
                        onNotify(`Kategori skill "${cat.category_name_id}" berhasil dihapus.`);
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
          );
        })}
      </div>
    </div>
  );
};
