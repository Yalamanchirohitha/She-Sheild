import { useState } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import { formatDate } from '../../config/brand.js';

export function ComplaintTimeline({ history = [] }) {
  if (!history.length) {
    return <p className="text-sm text-ss-muted">No timeline entries yet.</p>;
  }
  return (
    <div className="relative ml-2 border-l-2 border-pink-100 pl-6 space-y-5">
      {history.map((item, idx) => (
        <div key={item._id || idx} className="relative">
          <span className="absolute -left-[31px] top-1 h-3.5 w-3.5 rounded-full bg-ss-gradient ring-4 ring-pink-50" />
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-ss-ink">{item.status}</span>
            {item.priority && (
              <span className="rounded-full bg-pink-50 px-2 py-0.5 text-[10px] font-semibold text-ss-primary">
                {item.priority}
              </span>
            )}
          </div>
          <p className="text-xs text-ss-muted mt-0.5">
            {formatDate(item.createdAt, true)}
            {item.updatedBy?.name ? ` · ${item.updatedBy.name}` : item.updatedByRole ? ` · ${item.updatedByRole}` : ''}
          </p>
          {item.remark && (
            <p className="mt-1.5 text-sm text-gray-700 leading-relaxed">{item.remark}</p>
          )}
        </div>
      ))}
    </div>
  );
}

export function EvidenceGallery({ images = [] }) {
  const [selected, setSelected] = useState(null);

  if (!images.length) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-sm text-ss-muted">
        <ImageIcon className="w-5 h-5" />
        No evidence images attached to this complaint.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {images.map((img) => {
          const url = `/api/uploads/${encodeURIComponent(img.filename)}`;
          return (
            <button
              key={img._id || img.filename}
              type="button"
              onClick={() => setSelected({ ...img, url })}
              className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-gray-50 aspect-square shadow-sm"
            >
              <img
                src={url}
                alt={img.originalName || 'Evidence'}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </button>
          );
        })}
      </div>

      {selected && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelected(null)}
        >
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="absolute top-5 right-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="Close preview"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={selected.url}
            alt={selected.originalName || 'Evidence preview'}
            className="max-h-[85vh] max-w-[90vw] rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
