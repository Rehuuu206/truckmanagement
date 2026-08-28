import React, { useState } from 'react';
import { Bell, ChevronDown, Menu, ChevronLeft, ChevronRight, Building2 } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { monthLabel } from '../../utils/calc';

interface HeaderProps {
  title: string;
}

export const Header: React.FC<HeaderProps> = ({ title }) => {
  const { selectedMonth, setSelectedMonth, toggleSidebar } = useStore();
  const [notifOpen, setNotifOpen] = useState(false);

  const changeMonth = (delta: number) => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  return (
    <header className="h-16 bg-white border-b border-slate-100 flex items-center px-4 lg:px-6 gap-4 shrink-0 sticky top-0 z-30">
      {/* Mobile menu */}
      <button
        className="lg:hidden text-slate-500 hover:text-slate-700 p-1"
        onClick={toggleSidebar}
      >
        <Menu size={22} />
      </button>

      {/* Title */}
      <h1 className="text-lg font-semibold text-slate-800 flex-1 truncate">{title}</h1>

      {/* Month selector */}
      <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5">
        <button
          onClick={() => changeMonth(-1)}
          className="p-1 rounded hover:bg-slate-200 transition-colors"
        >
          <ChevronLeft size={15} className="text-slate-500" />
        </button>
        <span className="text-sm font-medium text-slate-700 min-w-[110px] text-center">
          {monthLabel(selectedMonth)}
        </span>
        <button
          onClick={() => changeMonth(1)}
          className="p-1 rounded hover:bg-slate-200 transition-colors"
        >
          <ChevronRight size={15} className="text-slate-500" />
        </button>
      </div>

      {/* Notifications */}
      <div className="relative">
        <button
          className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
          onClick={() => setNotifOpen(!notifOpen)}
        >
          <Bell size={19} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full" />
        </button>
        {notifOpen && (
          <div className="absolute right-0 top-11 w-72 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100">
              <p className="text-sm font-semibold text-slate-700">Notifications</p>
            </div>
            {[
              { text: 'KA-08 is due for service', time: '2h ago', dot: 'bg-amber-400' },
              { text: 'Monthly report ready', time: '1d ago', dot: 'bg-blue-400' },
              { text: 'New trip added successfully', time: '2d ago', dot: 'bg-emerald-400' },
            ].map((n, i) => (
              <div key={i} className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition-colors">
                <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.dot}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700">{n.text}</p>
                  <p className="text-xs text-slate-400">{n.time}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Company */}
      <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
          <Building2 size={15} className="text-white" />
        </div>
        <div className="hidden md:block">
          <p className="text-xs font-semibold text-slate-700 leading-tight">ABC Transport</p>
          <p className="text-[11px] text-slate-400 leading-tight">& Logistics</p>
        </div>
        <ChevronDown size={14} className="text-slate-400" />
      </div>
    </header>
  );
};
