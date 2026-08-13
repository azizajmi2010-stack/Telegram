import React from 'react';
import { useGiveaway } from '../context/GiveawayContext';
import { Gift, ShieldCheck, Users, LogOut, Send } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    isAdminUrlMode,
    adminAuth, 
    logoutAdmin 
  } = useGiveaway();

  const showAdminControls = isAdminUrlMode || adminAuth.isAuthenticated;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-900/20 border border-white/20">
            <Send className="w-5 h-5 text-white rotate-180" />
          </div>
          <div>
            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-white flex items-center gap-2">
              سحوبات التلغرام
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 font-bold uppercase">
                Direct
              </span>
            </span>
          </div>
        </div>

        {/* View Switcher Controls (ONLY visible when admin accessed via ?admin or logged in) */}
        {showAdminControls && (
          <div className="flex items-center gap-2">
            <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800">
              
              {/* Participant View Tab */}
              <button
                id="tab-participant"
                onClick={() => setActiveTab('participant')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'participant'
                    ? 'bg-sky-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>واجهة المشاركين</span>
              </button>

              {/* Admin View Tab */}
              <button
                id="tab-admin"
                onClick={() => setActiveTab('admin')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'admin'
                    ? 'bg-amber-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>لوحة الإدارة</span>
                {adminAuth.isAuthenticated && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                )}
              </button>
            </div>

            {/* Admin Logout Button if logged in */}
            {adminAuth.isAuthenticated && (
              <button
                id="btn-admin-logout"
                onClick={logoutAdmin}
                title="تسجيل الخروج من الإدارة"
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors border border-slate-800 hover:border-rose-500/20"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

      </div>
    </header>
  );
};
