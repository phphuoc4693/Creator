
import React from 'react';
import { LayoutDashboard, ListTodo, PenTool, Lightbulb, Music, BookOpen, Settings, ChevronRight } from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  activeView: ViewState;
  onChangeView: (view: ViewState) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, onChangeView }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'content', label: 'Quản lý nội dung', icon: ListTodo },
    { id: 'script', label: 'Soạn & Quay', icon: PenTool },
    { id: 'ideas', label: 'Kho ý tưởng', icon: Lightbulb },
    { id: 'music', label: 'Kho nhạc', icon: Music },
    { id: 'knowledge', label: 'Thư viện', icon: BookOpen },
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 h-screen flex flex-col sticky top-0 shadow-lg shadow-slate-100 z-50 font-vietnam">
      {/* Brand Logo */}
      <div className="p-6 pb-8 flex items-center justify-center">
         <div className="flex items-center space-x-2 group cursor-pointer">
            <div className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-slate-900/20 transform group-hover:scale-105 transition-all duration-300">
                <span className="relative top-[1px]">T</span>
            </div>
            <div className="flex flex-col">
                <h1 className="text-lg font-extrabold text-slate-900 leading-none tracking-tight">
                    TikTok<span className="text-brand-600">Master</span>
                </h1>
                <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mt-0.5">Studio</span>
            </div>
         </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-4 mb-2 mt-2">Menu chính</div>
        {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
                <button
                    key={item.id}
                    onClick={() => onChangeView(item.id as ViewState)}
                    className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 font-medium group relative overflow-hidden ${
                        isActive 
                        ? 'bg-brand-50 text-brand-700 shadow-sm shadow-brand-100/50' 
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                >
                    <div className="flex items-center space-x-3 relative z-10">
                        <Icon size={20} strokeWidth={isActive ? 2.5 : 2} className={`transition-colors duration-200 ${isActive ? 'text-brand-600' : 'text-slate-400 group-hover:text-slate-600'}`}/>
                        <span className={isActive ? 'font-bold' : ''}>{item.label}</span>
                    </div>
                    {isActive && (
                        <>
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-brand-600 rounded-r-full"></div>
                            <ChevronRight size={16} className="text-brand-400 animate-pulse"/>
                        </>
                    )}
                </button>
            );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 mt-auto border-t border-slate-100 bg-slate-50/30">
        <button className="w-full bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3 hover:border-brand-300 hover:shadow-md transition-all group">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md ring-2 ring-white">
                AD
            </div>
            <div className="flex-1 min-w-0 text-left">
                <p className="text-sm font-bold text-slate-900 truncate group-hover:text-brand-700 transition-colors">Admin User</p>
                <div className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-green-500 mr-1.5 animate-pulse"></div>
                    <p className="text-xs text-slate-500 truncate">Pro Plan</p>
                </div>
            </div>
            <Settings size={18} className="text-slate-400 group-hover:text-slate-600 transition-transform group-hover:rotate-45"/>
        </button>
      </div>
    </div>
  );
};
