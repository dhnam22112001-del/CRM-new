import React from 'react';
import { LayoutDashboard, Users, FileUp, BarChart3, Settings, LogOut, HeartPulse } from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'import', label: 'Excel Import', icon: FileUp },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  return (
    <div className="w-64 bg-slate-900 text-slate-300 flex flex-col fixed left-0 top-0 h-screen z-20 shrink-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white font-bold shadow-sm">
          H
        </div>
        <span className="text-white font-semibold tracking-tight text-lg">Holter CRM</span>
      </div>

      <nav className="flex-1 px-4 py-2 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors group",
              activeTab === item.id
                ? "bg-slate-800 text-white"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            )}
          >
            <item.icon size={18} className={cn(
              "transition-colors",
              activeTab === item.id ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300"
            )} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300">
            AT
          </div>
          <div>
            <p className="text-xs font-medium text-white">Dr. Aris Thorne</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest">Administrator</p>
          </div>
        </div>
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium text-slate-500 hover:bg-slate-800 hover:text-white transition-all">
          <Settings size={16} />
          Settings
        </button>
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition-all">
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </div>
  );
}
