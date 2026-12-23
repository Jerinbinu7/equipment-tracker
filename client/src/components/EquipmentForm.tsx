import { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import {
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  type Equipment,
  type EquipmentInput,
  type EquipmentStatus,
  type EquipmentType,
} from '../types/equipment';

interface EquipmentFormProps {
  isOpen: boolean;
  editingItem: Equipment | null;
  onClose: () => void;
  onSubmit: (data: EquipmentInput) => Promise<void>;
}

export function EquipmentForm({ isOpen, editingItem, onClose, onSubmit }: EquipmentFormProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<EquipmentType>('ROV');
  const [status, setStatus] = useState<EquipmentStatus>('Available');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (editingItem) {
        setName(editingItem.name);
        setType(editingItem.type);
        setStatus(editingItem.status);
      } else {
        setName('');
        setType('ROV');
        setStatus('Available');
      }
      setError('');
    }
  }, [isOpen, editingItem]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Equipment name cannot be empty.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onSubmit({ name: trimmed, type, status });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save equipment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-[#14243A] text-white">
          <h3 className="text-base font-semibold">
            {editingItem ? 'Edit Equipment' : 'Add New Equipment'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="equipment-name" className="block text-sm font-medium text-[#1F2937] mb-1">
              Equipment Name <span className="text-red-500">*</span>
            </label>
            <input
              id="equipment-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., ROV Unit 01"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#16A36A] focus:border-[#16A36A]"
              autoFocus
            />
          </div>

          <div>
            <label htmlFor="equipment-type" className="block text-sm font-medium text-[#1F2937] mb-1">
              Equipment Type <span className="text-red-500">*</span>
            </label>
            <select
              id="equipment-type"
              value={type}
              onChange={(e) => setType(e.target.value as EquipmentType)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-[#1F2937] bg-white focus:outline-none focus:ring-2 focus:ring-[#16A36A] focus:border-[#16A36A]"
            >
              {EQUIPMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="equipment-status" className="block text-sm font-medium text-[#1F2937] mb-1">
              Equipment Status <span className="text-red-500">*</span>
            </label>
            <select
              id="equipment-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as EquipmentStatus)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-[#1F2937] bg-white focus:outline-none focus:ring-2 focus:ring-[#16A36A] focus:border-[#16A36A]"
            >
              {EQUIPMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 rounded-lg text-sm font-medium text-[#64748B] hover:text-[#1F2937] hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[#16A36A] hover:bg-[#128858] text-white shadow-sm disabled:opacity-60 transition-colors"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {editingItem ? 'Save Equipment' : 'Save Equipment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
