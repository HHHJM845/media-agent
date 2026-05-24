import { Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/utils';
import { Plus, Settings, LayoutDashboard, TrendingUp, Edit3, Sparkles, Send } from 'lucide-react';

const NAV_ITEMS = [
  { label: '概览', path: '/', icon: LayoutDashboard },
  { label: '热点选题', path: '/hot-topics', icon: TrendingUp },
  { label: '编辑器', path: '/editor', icon: Edit3 },
  { label: '审核', path: '/review', icon: Sparkles },
  { label: '发布', path: '/publish', icon: Send },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside className="w-[260px] h-screen fixed left-0 top-0 bg-surface-container-low border-r border-outline-variant flex flex-col py-md z-50">
      <div className="px-lg mb-xl">
        <h2 className="text-h2 font-bold text-primary-container">Studio Pro</h2>
        <p className="text-body-md text-on-surface-variant flex items-center">个人专业版</p>
      </div>

      <nav className="flex-grow flex flex-col gap-xs">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
          const Icon = item.icon;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-md px-lg py-sm transition-all duration-200 ease-in-out text-label-md",
                isActive 
                  ? "text-primary-container font-bold border-l-4 border-primary-container bg-surface-container-high" 
                  : "text-on-surface-variant hover:bg-surface-container-highest"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-lg flex flex-col gap-sm">
        <button className="w-full bg-primary-container text-white py-sm px-md rounded font-label-md flex items-center justify-center gap-sm hover:opacity-90 transition-all">
          <Plus className="w-[18px] h-[18px]" />
          <span>新建项目</span>
        </button>
        <Link
          to="/settings"
          className={cn(
            "flex items-center gap-md px-lg py-sm hover:bg-surface-container-highest transition-all duration-200 ease-in-out text-label-md w-full",
            location.pathname === '/settings'
              ? "text-primary-container font-bold bg-surface-container-high"
              : "text-on-surface-variant"
          )}
        >
          <Settings className="w-5 h-5" />
          <span>设置</span>
        </Link>
      </div>
    </aside>
  );
}
