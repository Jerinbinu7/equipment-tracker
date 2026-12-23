import { AlertTriangle, Loader2 } from 'lucide-react';
import type { Equipment } from '../types/equipment';

interface DeleteConfirmModalProps {
  item: Equipment | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  item,
  deleting,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-sm p-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#1F2937]">Delete Equipment</h3>
            <p className="mt-1 text-sm text-[#64748B]">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-[#1F2937]">{item.name}</span>? This action cannot
              be undone and will sync across all connected sessions.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={deleting}
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#64748B] hover:text-[#1F2937] hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-red-600 hover:bg-red-700 text-white shadow-sm disabled:opacity-60 transition-colors"
          >
            {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
