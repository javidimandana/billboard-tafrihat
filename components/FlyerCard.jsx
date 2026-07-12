'use client';

import { MapPin, Calendar, Pin } from 'lucide-react';
import { catMeta } from '@/lib/constants';

export default function FlyerCard({ item, onOpen }) {
  const meta = catMeta(item.category);
  const Icon = meta.icon;

  return (
    <button
      onClick={() => onOpen(item)}
      className="relative text-right w-full transition-transform duration-200 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber"
      style={{ transform: `rotate(${item.rotate}deg)` }}
    >
      <div
        className="absolute -top-3 left-1/2 -translate-x-1/2 w-10 h-5 rounded-sm opacity-90 z-10"
        style={{ backgroundColor: item.accent, transform: 'rotate(-6deg)' }}
      />
      <div className="absolute -top-2 -right-2 rounded-full p-1.5 shadow-md z-10 bg-charcoal">
        <Pin size={12} className="text-paper" />
      </div>

      <div className="p-5 pt-6 shadow-lg bg-paper text-charcoal" style={{ boxShadow: '0 8px 20px rgba(0,0,0,0.35)' }}>
        <div
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold mb-3 text-ink"
          style={{ backgroundColor: item.accent }}
        >
          <Icon size={13} />
          {meta.label}
        </div>

        {item.image_url && (
          <img
            src={item.image_url}
            alt={item.title}
            className="w-full h-32 object-cover mb-3 -mt-1"
          />
        )}

        <h3 className="text-xl mb-2 leading-snug font-display">{item.title}</h3>

        <p
          className="text-sm mb-4 opacity-80"
          style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {item.description}
        </p>

        <div className="flex items-center justify-between text-xs opacity-70 pt-3 border-t border-paperShade">
          <span className="flex items-center gap-1"><MapPin size={13} />{item.city}</span>
          {item.date && <span className="flex items-center gap-1"><Calendar size={13} />{item.date}</span>}
        </div>
      </div>
    </button>
  );
}
