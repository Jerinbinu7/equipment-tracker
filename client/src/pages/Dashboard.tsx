import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Boxes,
  CheckCircle2,
  Activity,
  Wrench,
  Search,
  Filter,
  AlertCircle,
  CheckCircle,
  X,
} from 'lucide-react';
import {
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  type Equipment,
  type EquipmentInput,
  type EquipmentStatus,
} from '../types/equipment';
import { equipmentService } from '../services/equipmentService';
import { useSocket } from '../hooks/useSocket';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { StatCard } from '../components/StatCard';
import { EquipmentTable } from '../components/EquipmentTable';
import { EquipmentForm } from '../components/EquipmentForm';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';

interface Toast {
  id: number;
  type: 'success' | 'error';
  message: string;
}

interface DashboardProps {
  onLogout?: () => void;
  showLogout?: boolean;
}

export function Dashboard({ onLogout, showLogout = false }: DashboardProps) {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'equipment'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Equipment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Equipment | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const fetchEquipment = useCallback(async () => {
    try {
      setError('');
      const data = await equipmentService.getAll();
      setEquipment(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load equipment records.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEquipment();
  }, [fetchEquipment]);

  // Real-time Socket.IO synchronization
  const { connectionState } = useSocket({
    onCreated: (item) => {
      setEquipment((prev) => {
        const itemId = item.id || item._id;
        if (prev.some((e) => (e.id || e._id) === itemId)) return prev;
        return [item, ...prev];
      });
    },
    onUpdated: (item) => {
      const itemId = item.id || item._id;
      setEquipment((prev) =>
        prev.map((e) => ((e.id || e._id) === itemId ? { ...e, ...item } : e))
      );
    },
    onStatusChanged: (item) => {
      const itemId = item.id || item._id;
      setEquipment((prev) =>
        prev.map((e) => ((e.id || e._id) === itemId ? { ...e, ...item } : e))
      );
    },
    onDeleted: ({ id }) => {
      setEquipment((prev) => prev.filter((e) => (e.id || e._id) !== id));
    },
    onReconnect: () => {
      fetchEquipment();
    },
  });

  // Summary card stats calculated from actual database records
  const stats = useMemo(() => {
    const total = equipment.length;
    const available = equipment.filter((e) => e.status === 'Available').length;
    const inUse = equipment.filter((e) => e.status === 'In Use').length;
    const maintenance = equipment.filter((e) => e.status === 'Maintenance').length;
    return { total, available, inUse, maintenance };
  }, [equipment]);

  // Filtered equipment list
  const filteredEquipment = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return equipment.filter((item) => {
      const matchesSearch = !query || item.name.toLowerCase().includes(query);
      const matchesType = typeFilter === 'All' || item.type === typeFilter;
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [equipment, searchQuery, typeFilter, statusFilter]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (item: Equipment) => {
    setEditingItem(item);
    setFormOpen(true);
  };

  const handleFormSubmit = async (data: EquipmentInput) => {
    if (editingItem) {
      const id = editingItem.id || editingItem._id || '';
      const updated = await equipmentService.update(id, data);
      setEquipment((prev) =>
        prev.map((e) => ((e.id || e._id) === id ? updated : e))
      );
      addToast('success', `"${updated.name}" updated successfully.`);
    } else {
      const created = await equipmentService.create(data);
      setEquipment((prev) => {
        const createdId = created.id || created._id;
        if (prev.some((e) => (e.id || e._id) === createdId)) return prev;
        return [created, ...prev];
      });
      addToast('success', `"${created.name}" added successfully.`);
    }
  };

  const handleStatusChange = async (id: string, status: EquipmentStatus) => {
    try {
      const updated = await equipmentService.updateStatus(id, status);
      setEquipment((prev) =>
        prev.map((e) => ((e.id || e._id) === id ? updated : e))
      );
      addToast('success', `Status updated to "${status}".`);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id || deleteTarget._id || '';
    setDeleting(true);
    try {
      await equipmentService.remove(id);
      setEquipment((prev) => prev.filter((e) => (e.id || e._id) !== id));
      addToast('success', `"${deleteTarget.name}" deleted successfully.`);
      setDeleteTarget(null);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to delete equipment.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7FA]">
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={onLogout}
        showLogout={showLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          title={activeTab === 'dashboard' ? 'Equipment Dashboard' : 'Equipment Inventory'}
          connectionState={connectionState}
          onMenuClick={() => setSidebarOpen(true)}
          onAddClick={handleOpenAdd}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* WebSocket Warning Banner */}
          {connectionState === 'disconnected' && !loading && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                Real-time connection lost. Changes from other sessions will sync automatically when reconnected.
              </span>
            </div>
          )}

          {/* API Error Banner */}
          {error && (
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                onClick={fetchEquipment}
                className="text-xs font-semibold underline hover:no-underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Summary Cards */}
          {activeTab === 'dashboard' && (
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Equipment"
                value={stats.total}
                icon={<Boxes className="w-5 h-5 text-[#14243A]" />}
                accentClass="bg-slate-100"
              />
              <StatCard
                title="Available"
                value={stats.available}
                icon={<CheckCircle2 className="w-5 h-5 text-[#16A36A]" />}
                accentClass="bg-emerald-50"
              />
              <StatCard
                title="In Use"
                value={stats.inUse}
                icon={<Activity className="w-5 h-5 text-blue-600" />}
                accentClass="bg-blue-50"
              />
              <StatCard
                title="Maintenance"
                value={stats.maintenance}
                icon={<Wrench className="w-5 h-5 text-amber-600" />}
                accentClass="bg-amber-50"
              />
            </section>
          )}

          {/* Search and Filters */}
          <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by equipment name..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 text-sm text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#16A36A] focus:border-[#16A36A]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                <Filter className="w-3.5 h-3.5" />
                <span>Filter:</span>
              </div>

              <select
                aria-label="Filter by type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm text-[#1F2937] bg-white focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
              >
                <option value="All">All Types</option>
                {EQUIPMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm text-[#1F2937] bg-white focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
              >
                <option value="All">All Statuses</option>
                {EQUIPMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Equipment Table */}
          <section>
            <EquipmentTable
              items={filteredEquipment}
              loading={loading}
              onEdit={handleOpenEdit}
              onDelete={(item) => setDeleteTarget(item)}
              onStatusChange={handleStatusChange}
            />
          </section>
        </main>
      </div>

      {/* Add / Edit Modal */}
      <EquipmentForm
        isOpen={formOpen}
        editingItem={editingItem}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        item={deleteTarget}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-lg shadow-lg border text-sm font-medium ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === 'success' ? (
                <CheckCircle className="w-4 h-4 text-[#16A36A] shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
            <button
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="text-current opacity-60 hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
