'use client';

import { X, MapPin, Calendar, Phone, Trash2 } from 'lucide-react';
import { catMeta } from '@/lib/constants';

export default function DetailModal({ item, onClose, onDelete, canDelete }) {
  if (!item) return null;
  const meta = catMeta(item.category);
  const Icon = meta.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10,10,20,0.65)' }}
      onClick={onClose}
    >
      <div
        className="max-w-md w-full p-6 relative max-h-[85vh] overflow-y-auto bg-paper text-charcoal"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 left-4 opacity-60 hover:opacity-100">
          <X size={20} />
        </button>

        <div
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold mb-4 text-ink"
          style={{ backgroundColor: item.accent }}
        >
          <Icon size={13} />
          {meta.label}
        </div>

        {item.image_url && (
          <img src={item.image_url} alt={item.title} className="w-full h-44 object-cover mb-4" />
        )}

        <h2 className="text-2xl mb-3 leading-snug font-display">{item.title}</h2>
        <p className="text-sm leading-7 mb-5 opacity-85">{item.description}</p>

        <div className="space-y-2 text-sm border-t border-paperShade pt-4">
          <div className="flex items-center gap-2"><MapPin size={15} /> {item.city}</div>
          {item.date && <div className="flex items-center gap-2"><Calendar size={15} /> {item.date}</div>}
          {item.contact && <div className="flex items-center gap-2"><Phone size={15} /> {item.contact}</div>}
        </div>

        {canDelete && (
          <button
            onClick={() => onDelete(item.id)}
            className="mt-6 flex items-center gap-1.5 text-xs opacity-60 hover:opacity-100"
          >
            <Trash2 size={14} /> حذف آگهی
          </button>
        )}
      </div>
    </div>
  );
}
