import { Menu, Plus, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import type { ConnectionState } from '../types/equipment';

interface NavbarProps {
  title: string;
  connectionState: ConnectionState;
  onMenuClick: () => void;
  onAddClick: () => void;
}

export function Navbar({ title, connectionState, onMenuClick, onAddClick }: NavbarProps) {
  const connectionMeta: Record<
    ConnectionState,
    { label: string; classes: string; dot: string; icon: typeof Wifi }
  > = {
    connected: {
      label: 'Connected',
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dot: 'bg-[#16A36A]',
      icon: Wifi,
    },
    reconnecting: {
      label: 'Reconnecting',
      classes: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500 animate-pulse',
      icon: RefreshCw,
    },
    disconnected: {
      label: 'Disconnected',
      classes: 'bg-red-50 text-red-700 border-red-200',
      dot: 'bg-red-500',
      icon: WifiOff,
    },
  };

  const meta = connectionMeta[connectionState];
  const StatusIcon = meta.icon;

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h2 className="text-lg sm:text-xl font-semibold text-[#14243A]">{title}</h2>
      </div>

      <div className="flex items-center gap-3">
        <div
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${meta.classes}`}
          title={`Real-time WebSocket status: ${meta.label}`}
        >
          <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
          <StatusIcon className="w-3.5 h-3.5 hidden sm:block" />
          <span>{meta.label}</span>
        </div>

        <button
          onClick={onAddClick}
          className="inline-flex items-center gap-2 bg-[#16A36A] hover:bg-[#128858] text-white text-sm font-medium px-3.5 py-2 rounded-lg shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Equipment</span>
        </button>
      </div>
    </header>
  );
}
