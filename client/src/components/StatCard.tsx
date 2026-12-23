import type { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: number;
  icon: ReactNode;
  accentClass: string;
}

export function StatCard({ title, value, icon, accentClass }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[#64748B]">{title}</p>
          <p className="mt-1.5 text-3xl font-bold text-[#1F2937] tabular-nums">{value}</p>
        </div>
        <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${accentClass}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
