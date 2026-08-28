import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Truck, Users, Route, Receipt,
  BarChart3, Settings, Building2, ChevronLeft, Menu
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { clsx } from 'clsx';

const navItems = [
  { to: '/',        label: 'Dashboard',        icon: LayoutDashboard },
  { to: '/trucks',  label: 'Trucks',           icon: Truck },
  { to: '/drivers', label: 'Drivers',          icon: Users },
  { to: '/trips',   label: 'Trips',            icon: Route },
  { to: '/expenses',label: 'Expenses',         icon: Receipt },
  { to: '/reports', label: 'Monthly Reports',  icon: BarChart3 },
];

const bottomItems = [
  { to: '/company',  label: 'Company',  icon: Building2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const { sidebarOpen, toggleSidebar } = useStore();
  const navigate = useNavigate();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside
        className={clsx(
          'fixed top-0 left-0 h-full z-50 flex flex-col transition-all duration-300 ease-in-out',
          'bg-[#0f1c2e] text-white select-none',
          sidebarOpen ? 'w-64' : 'w-16',
          'lg:relative lg:translate-x-0',
          !sidebarOpen && '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className={clsx(
          'flex items-center gap-3 px-4 py-5 border-b border-white/10 shrink-0',
          !sidebarOpen && 'justify-center px-0'
        )}>
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate('/')}
          >
            <div className="w-9 h-9 bg-blue-500 rounded-xl flex items-center justify-center shrink-0 shadow">
              <Truck size={19} className="text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <div className="text-base font-bold leading-tight">FleetFlow</div>
                <div className="text-[11px] text-blue-300 leading-tight">Transport Management</div>
              </div>
            )}
          </div>
        </div>

        {/* Toggle btn */}
        <button
          onClick={toggleSidebar}
          className={clsx(
            'absolute -right-3 top-6 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-sm z-10 transition-transform',
            !sidebarOpen && 'rotate-180'
          )}
        >
          <ChevronLeft size={13} className="text-slate-600" />
        </button>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 scrollbar-thin">
          {sidebarOpen && (
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-3 mb-2">Navigation</p>
          )}
          <ul className="space-y-0.5">
            {navItems.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
                      isActive
                        ? 'bg-blue-500/20 text-blue-300'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white',
                      !sidebarOpen && 'justify-center px-0'
                    )
                  }
                  title={!sidebarOpen ? label : undefined}
                >
                  <Icon size={18} className="shrink-0" />
                  {sidebarOpen && <span>{label}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom */}
        <div className="border-t border-white/10 py-4 px-2">
          <ul className="space-y-0.5">
            {bottomItems.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
                      isActive
                        ? 'bg-blue-500/20 text-blue-300'
                        : 'text-slate-400 hover:bg-white/10 hover:text-white',
                      !sidebarOpen && 'justify-center px-0'
                    )
                  }
                  title={!sidebarOpen ? label : undefined}
                >
                  <Icon size={18} className="shrink-0" />
                  {sidebarOpen && <span>{label}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </>
  );
};
