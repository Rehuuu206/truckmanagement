import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { ToastContainer } from '../ui/Toast';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/trucks': 'Truck Management',
  '/drivers': 'Driver Management',
  '/trips': 'Trips',
  '/expenses': 'Expenses',
  '/reports': 'Monthly Reports',
  '/company': 'Company',
  '/settings': 'Settings',
};

export const Layout: React.FC = () => {
  const location = useLocation();

  // Match truck detail pages
  const title =
    pageTitles[location.pathname] ||
    (location.pathname.startsWith('/trucks/') ? 'Truck Details' : 'FleetFlow');

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header title={title} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 scrollbar-thin">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
};
