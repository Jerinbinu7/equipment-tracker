import { Pencil, Trash2, Loader2, PackageOpen } from 'lucide-react';
import {
  EQUIPMENT_STATUSES,
  type Equipment,
  type EquipmentStatus,
} from '../types/equipment';
import { StatusBadge } from './StatusBadge';

interface EquipmentTableProps {
  items: Equipment[];
  loading: boolean;
  onEdit: (item: Equipment) => void;
  onDelete: (item: Equipment) => void;
  onStatusChange: (id: string, status: EquipmentStatus) => void;
}

const formatTimestamp = (iso: string) => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

export function EquipmentTable({
  items,
  loading,
  onEdit,
  onDelete,
  onStatusChange,
}: EquipmentTableProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 flex flex-col items-center justify-center text-[#64748B]">
        <Loader2 className="w-8 h-8 animate-spin text-[#16A36A] mb-3" />
        <p className="text-sm font-medium">Loading equipment records...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
          <PackageOpen className="w-6 h-6 text-[#64748B]" />
        </div>
        <h3 className="text-base font-semibold text-[#1F2937]">No equipment found</h3>
        <p className="mt-1 text-sm text-[#64748B] max-w-sm">
          Try adjusting your search or filter criteria, or add a new equipment record to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              <th className="py-3.5 px-4">ID</th>
              <th className="py-3.5 px-4">Equipment Name</th>
              <th className="py-3.5 px-4">Type</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Last Updated</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {items.map((item) => {
              const id = item.id || item._id || '';
              return (
                <tr key={id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-xs text-[#64748B] whitespace-nowrap">
                    {id.slice(-8)}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-[#1F2937] whitespace-nowrap">
                    {item.name}
                  </td>
                  <td className="py-3.5 px-4 text-[#64748B] whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-[#14243A]">
                      {item.type}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={item.status} />
                      <select
                        aria-label={`Change status for ${item.name}`}
                        value={item.status}
                        onChange={(e) => onStatusChange(id, e.target.value as EquipmentStatus)}
                        className="text-xs border border-slate-200 rounded-md px-2 py-1 bg-white text-[#64748B] hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
                      >
                        {EQUIPMENT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-[#64748B] whitespace-nowrap text-xs">
                    {formatTimestamp(item.updatedAt)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => onEdit(item)}
                        className="p-2 rounded-lg text-slate-500 hover:text-[#14243A] hover:bg-slate-100 transition-colors"
                        title="Edit equipment"
                        aria-label={`Edit ${item.name}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(item)}
                        className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Delete equipment"
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
