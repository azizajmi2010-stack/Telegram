import React from 'react';
import { GiveawayProvider, useGiveaway } from './context/GiveawayContext';
import { Navbar } from './components/Navbar';
import { ParticipantView } from './components/ParticipantView';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';
import { Lock, ShieldCheck } from 'lucide-react';

const AppContent: React.FC = () => {
  const { activeTab, setActiveTab, adminAuth, isAdminUrlMode } = useGiveaway();

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-sky-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 w-full flex flex-col justify-center">
        {activeTab === 'participant' ? (
          <ParticipantView />
        ) : adminAuth.isAuthenticated ? (
          <AdminDashboard />
        ) : (
          <AdminLogin />
        )}
      </main>

      {/* Modern Minimal Footer */}
      <footer className="w-full border-t border-slate-900 bg-slate-950/80 py-5 text-center text-xs text-slate-500">
        <div className="max-w-4xl mx-auto px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-slate-400 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>نظام السحب المباشر نشط</span>
          </div>

          {/* Discreet Admin Entrance */}
          <div>
            {!adminAuth.isAuthenticated && activeTab === 'participant' ? (
              <button
                id="btn-secret-admin"
                onClick={() => setActiveTab('admin')}
                title="لوحة الإدارة"
                className="opacity-30 hover:opacity-100 text-slate-400 hover:text-sky-400 p-1.5 rounded transition-all cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            ) : adminAuth.isAuthenticated ? (
              <span className="text-[11px] text-amber-400/80 flex items-center gap-1 font-semibold">
                <ShieldCheck className="w-3 h-3" />
                <span>وضع الإدارة مفعّل</span>
              </span>
            ) : null}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <GiveawayProvider>
      <AppContent />
    </GiveawayProvider>
  );
}
