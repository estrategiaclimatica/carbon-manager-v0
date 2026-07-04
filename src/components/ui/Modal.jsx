import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null;

  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ec-dark/40" onClick={onClose} />
      <div className={`relative w-full ${widths[size]} bg-white rounded-xl shadow-xl max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-ec-border sticky top-0 bg-white">
          <h2 className="text-sm font-semibold text-ec-dark">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-ec-dark" aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
