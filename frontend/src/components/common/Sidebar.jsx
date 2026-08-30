import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, BarChart3, MessageSquare, History, Shield, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ type = "admin" }) => {
  const location = useLocation();
  const { user } = useAuth();
  const isActive = (path) => location.pathname === path;

  const adminLinks = [
    { path: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
    { path: '/admin/documents', label: 'Document Library', icon: FileText },
    { path: '/admin/analytics', label: 'Deep Analytics & Gaps', icon: BarChart3 },
  ];

  return (
    <aside className="w-64 shrink-0 glass-panel border-r border-slate-800/80 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between hidden md:flex">
      <div className="space-y-6">
        {/* Header */}
        <div className="px-3 py-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-400">
            <Shield className="w-4 h-4" />
            Administration Portal
          </div>
          <p className="text-xs text-slate-400 mt-1">Manage documents & monitor RAG accuracy</p>
        </div>

        {/* Navigation */}
        <nav className="space-y-1.5">
          {adminLinks.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-brand-600/20 to-purple-600/20 text-brand-300 border border-brand-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-brand-400' : 'text-slate-500'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Back to Student Chat */}
      <div className="pt-4 border-t border-slate-800/80">
        <Link
          to="/chat"
          className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Switch to Student Chat
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
