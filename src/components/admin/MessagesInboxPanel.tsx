import React, { useState } from 'react';
import { CheckCheck, Inbox, Mail, MailOpen, Trash2 } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

interface MessagesInboxPanelProps {
  onNotify: (msg: string) => void;
}

export const MessagesInboxPanel: React.FC<MessagesInboxPanelProps> = ({ onNotify }) => {
  const { messages, markMessageRead, deleteMessage } = usePortfolio();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const unreadCount = messages.filter((m) => !m.is_read).length;
  const visibleMessages = filter === 'unread' ? messages.filter((m) => !m.is_read) : messages;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0e1523] p-5">
        <div>
          <h3 className="font-display text-base font-bold text-white">
            Inbox Pesan Pengunjung
          </h3>
          <p className="text-xs text-slate-400">
            Pesan yang dikirim melalui form Contact di halaman utama masuk ke sini secara langsung.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 font-mono text-xs">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-lg px-3 py-1.5 transition ${
              filter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Semua ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={`rounded-lg px-3 py-1.5 transition ${
              filter === 'unread'
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Belum Dibaca ({unreadCount})
          </button>
        </div>
      </div>

      {visibleMessages.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-[#0e1523]/50 py-16 text-center text-slate-400">
          <Inbox className="mb-3 h-8 w-8 text-slate-500" />
          <p className="text-sm">Tidak ada pesan pada filter ini.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleMessages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-2xl border p-5 transition ${
                msg.is_read
                  ? 'border-slate-800 bg-[#0e1523]/70'
                  : 'border-emerald-500/40 bg-[#0e1523] shadow-[0_8px_30px_rgba(16,185,129,0.08)]'
              }`}
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {!msg.is_read ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
                        <Mail className="h-3 w-3" />
                        <span>Baru</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 font-mono text-[11px] text-slate-400">
                        <MailOpen className="h-3 w-3" />
                        <span>Dibaca</span>
                      </span>
                    )}
                    <h4 className="font-display text-base font-bold text-white">
                      {msg.sender_name}
                    </h4>
                    <span className="font-mono text-xs text-sky-400">&lt;{msg.sender_email}&gt;</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-300">{msg.message_body}</p>
                  <p className="font-mono text-[11px] text-slate-500">
                    {new Date(msg.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await markMessageRead(msg.id, !msg.is_read);
                      onNotify(
                        msg.is_read
                          ? 'Pesan ditandai belum dibaca.'
                          : 'Pesan ditandai sudah dibaca.'
                      );
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>{msg.is_read ? 'Tandai Baru' : 'Tandai Dibaca'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteMessage(msg.id);
                      onNotify('Pesan dihapus dari inbox.');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
