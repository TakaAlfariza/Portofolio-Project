import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import type { AboutRoleHighlight } from '../../types/portfolio';
import { renderDynamicIcon } from '../../utils/iconRegistry';
import type { ConfirmRequest } from './ActionConfirmModal';
import { IconPicker } from './IconPicker';

interface RoleHighlightsPanelProps {
  onNotify: (msg: string) => void;
  onConfirmAction: (req: ConfirmRequest) => void;
}

export const RoleHighlightsPanel: React.FC<RoleHighlightsPanelProps> = ({
  onNotify,
  onConfirmAction,
}) => {
  const { portfolio, createRoleHighlight, updateRoleHighlight, deleteRoleHighlight } =
    usePortfolio();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [roleTitle, setRoleTitle] = useState('');
  const [iconName, setIconName] = useState('code-2');
  const [techTagsInput, setTechTagsInput] = useState('');
  const [displayOrder, setDisplayOrder] = useState(portfolio.roleHighlights.length + 1);

  const resetForm = () => {
    setEditingId(null);
    setRoleTitle('');
    setIconName('code-2');
    setTechTagsInput('');
    setDisplayOrder(portfolio.roleHighlights.length + 1);
  };

  const startEdit = (item: AboutRoleHighlight) => {
    setEditingId(item.id);
    setRoleTitle(item.role_title);
    setIconName(item.icon_name);
    setTechTagsInput(item.tech_tags.join(', '));
    setDisplayOrder(item.display_order);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleTitle.trim()) return;
    const tags = techTagsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const isEditing = Boolean(editingId);
    onConfirmAction({
      title: isEditing ? 'Konfirmasi Perubahan Role Highlight' : 'Konfirmasi Tambah Role Highlight',
      description: isEditing
        ? `Apakah Anda yakin ingin menyimpan perubahan pada "${roleTitle.trim()}"?`
        : `Apakah Anda yakin ingin menambahkan kotak role baru "${roleTitle.trim()}"?`,
      confirmText: isEditing ? 'Ya, Simpan Perubahan' : 'Ya, Tambahkan Data',
      onConfirm: async () => {
        try {
          if (editingId) {
            await updateRoleHighlight(editingId, {
              role_title: roleTitle.trim(),
              icon_name: iconName,
              tech_tags: tags,
              display_order: Number(displayOrder) || 0,
            });
            onNotify(`Kotak role "${roleTitle.trim()}" berhasil diubah.`);
          } else {
            await createRoleHighlight({
              role_title: roleTitle.trim(),
              icon_name: iconName,
              tech_tags: tags,
              display_order: Number(displayOrder) || portfolio.roleHighlights.length + 1,
            });
            onNotify(`Kotak role baru "${roleTitle.trim()}" berhasil ditambahkan.`);
          }
          resetForm();
        } catch (err) {
          onNotify(err instanceof Error ? err.message : 'Gagal menyimpan role highlight.');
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
            {editingId ? 'Edit Kotak Role (About Me)' : 'Tambah Kotak Role (About Me)'}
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
          <label className="mb-1.5 block font-mono text-xs text-slate-300">Judul Role</label>
          <input
            type="text"
            required
            placeholder="Contoh: Web Developer"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">
            Tech Stack Tags (pisahkan koma)
          </label>
          <input
            type="text"
            placeholder="React.js, Next.js, Tailwind, Node.js"
            value={techTagsInput}
            onChange={(e) => setTechTagsInput(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs text-slate-300">Urutan Tampil</label>
          <input
            type="number"
            min={0}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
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
          <span>{editingId ? 'Update Kotak Role' : 'Tambah Kotak Role'}</span>
        </button>
      </form>

      {/* List */}
      <div className="space-y-3 lg:col-span-7">
        {portfolio.roleHighlights.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0e1523] p-5 sm:flex-row sm:items-center"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                  {renderDynamicIcon(item.icon_name, 'h-4 w-4')}
                </div>
                <div>
                  <h4 className="font-display text-sm font-bold text-white">{item.role_title}</h4>
                  <span className="font-mono text-[11px] text-slate-500">
                    Order #{item.display_order}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tech_tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onConfirmAction({
                    title: 'Hapus Kotak Role?',
                    description: `Apakah Anda yakin ingin menghapus kotak role "${item.role_title}"?`,
                    confirmText: 'Ya, Hapus',
                    variant: 'rose',
                    onConfirm: async () => {
                      await deleteRoleHighlight(item.id);
                      onNotify(`Kotak role "${item.role_title}" berhasil dihapus.`);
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
        ))}
      </div>
    </div>
  );
};
