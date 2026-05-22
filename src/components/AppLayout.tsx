import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Outlet } from 'react-router-dom';

export function AppLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="ml-[260px] flex-grow flex flex-col w-[calc(100%-260px)] relative">
        <Outlet />
      </div>
    </div>
  );
}
