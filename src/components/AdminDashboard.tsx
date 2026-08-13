import React, { useState } from 'react';
import { useGiveaway } from '../context/GiveawayContext';
import { DrawWinnerModal } from './DrawWinnerModal';
import { 
  Users, 
  Trophy, 
  PlusCircle, 
  RotateCcw, 
  Download, 
  Copy, 
  Check, 
  Trash2, 
  Search, 
  ExternalLink, 
  Settings, 
  Clock, 
  Gift, 
  Play, 
  Pause, 
  Sparkles,
  AlertTriangle,
  History,
  CheckCircle2,
  FileSpreadsheet,
  UserPlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AdminDashboard: React.FC = () => {
  const { 
    currentContest, 
    participants, 
    history, 
    removeParticipant, 
    startNewContest, 
    updateContestSettings,
    addSampleParticipants,
    clearHistory,
    getShareableLink
  } = useGiveaway();

  const [searchQuery, setSearchQuery] = useState('');
  const [isDrawModalOpen, setIsDrawModalOpen] = useState(false);
  const [showNewContestModal, setShowNewContestModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [activeAdminTab, setActiveAdminTab] = useState<'participants' | 'history'>('participants');
  
  const [newTitle, setNewTitle] = useState('');
  const [newPrize, setNewPrize] = useState('');
  const [newChannel, setNewChannel] = useState('');

  const [copiedNotification, setCopiedNotification] = useState(false);
  const [copiedLinkNotification, setCopiedLinkNotification] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filter participants by search query
  const filteredParticipants = participants.filter(p => 
    p.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.ticketNumber.toString().includes(searchQuery)
  );

  // Handle Export CSV
  const handleExportCSV = () => {
    if (participants.length === 0) return;

    const headers = ['رقم التذكرة', 'اسم المستخدم', 'تاريخ التسجيل'];
    const rows = participants.map(p => [
      p.ticketNumber,
      p.displayUsername,
      new Date(p.enteredAt).toLocaleString('ar-SA')
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `telegram_giveaway_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle Copy Usernames to clipboard
  const handleCopyList = () => {
    if (participants.length === 0) return;
    const text = participants.map(p => `#${p.ticketNumber} - ${p.displayUsername}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2500);
  };

  // Handle Copy Public Participant Link
  const handleCopyShareLink = () => {
    const link = getShareableLink();
    if (link) {
      navigator.clipboard.writeText(link);
      setCopiedLinkNotification(true);
      setTimeout(() => setCopiedLinkNotification(false), 3000);
    }
  };

  // Handle Start New Contest submit
  const handleConfirmNewContest = (e: React.FormEvent) => {
    e.preventDefault();
    startNewContest(
      newTitle || 'سحب تلغرام الحصري 🎁',
      newPrize || 'اشتراك بريميوم + جوائز نقدية',
      newChannel || currentContest.channelName || '@ExooOfficial'
    );
    setShowNewContestModal(false);
    setNewTitle('');
    setNewPrize('');
    setNewChannel('');
  };

  const toggleContestPause = () => {
    updateContestSettings({
      status: currentContest.status === 'paused' ? 'active' : 'paused'
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      
      {/* Share Link Banner for Participants */}
      <div className="rounded-3xl bg-gradient-to-r from-sky-950/80 via-slate-900 to-indigo-950/80 border border-sky-500/30 p-5 sm:p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-ping" />
            <h3 className="font-extrabold text-white text-base sm:text-lg flex items-center gap-2">
              <span>رابط المشاركة المخصص للمتابعين</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                واجهة نظيفة وخاصة
              </span>
            </h3>
          </div>
          <p className="text-xs text-slate-300">
            انسخ هذا الرابط وأرسله في قناتك أو مجموعتك على التلغرام. هذا الرابط يعرض فقط خانة كتابة اليوزر والتذكرة، ولا يُظهر أي بيانات للوحة الإدارة أو تفاصيل المسابقة.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            id="btn-copy-public-link"
            onClick={handleCopyShareLink}
            className={`w-full md:w-auto px-5 py-3 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
              copiedLinkNotification
                ? 'bg-emerald-600 text-white shadow-emerald-600/30 scale-105'
                : 'bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-sky-600/25 hover:scale-[1.02] active:scale-[0.98]'
            }`}
          >
            {copiedLinkNotification ? (
              <>
                <Check className="w-4 h-4 text-white" />
                <span>تم نسخ الرابط بنجاح! 📋</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>نسخ رابط المسابقة للمتابعين 🔗</span>
              </>
            )}
          </button>
        </div>
      </div>
      
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-6 rounded-3xl backdrop-blur-sm shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
              لوحة المنظم الرسمية
            </span>
            <span className={`text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5 ${
              currentContest.status === 'active' 
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                : currentContest.status === 'paused'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
            }`}>
              <span className={`w-2 h-2 rounded-full ${
                currentContest.status === 'active' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`} />
              {currentContest.status === 'active' && 'استقبال المشاركات نشط'}
              {currentContest.status === 'paused' && 'المسابقات متوقفة مؤقتاً'}
              {currentContest.status === 'completed' && 'تم إجراء السحب'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {currentContest.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 flex items-center gap-2">
            <span>الجائزة: <strong className="text-amber-400">{currentContest.prize}</strong></span>
            <span>•</span>
            <span>القناة: <strong className="text-sky-400">{currentContest.channelName}</strong></span>
          </p>
        </div>

        {/* Quick Top Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-toggle-pause"
            onClick={toggleContestPause}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
              currentContest.status === 'paused'
                ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-600/30'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            {currentContest.status === 'paused' ? (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>استئناف المشاركات</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>إيقاف مؤقت</span>
              </>
            )}
          </button>

          <button
            id="btn-open-settings"
            onClick={() => setShowSettingsModal(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>تعديل التفاصيل</span>
          </button>

          <button
            id="btn-add-samples"
            onClick={addSampleParticipants}
            title="إضافة 10 يوزرات تجريبية للاختبار السريع"
            className="px-3 py-2 rounded-xl text-xs font-bold text-sky-400 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 flex items-center gap-1.5 transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ يوزرات تجريبية</span>
          </button>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Live Participants Counter */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/40 border border-sky-500/30 shadow-xl relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">
              العداد المباشر
            </span>
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="my-4">
            <div className="text-4xl sm:text-5xl font-black font-mono text-white flex items-baseline gap-2">
              <span>{participants.length}</span>
              <span className="text-base text-slate-400 font-sans font-normal">مشارك مسجل</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              مشاركات فريدة 100% بدون أي تكرار
            </p>
          </div>
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(10, participants.length * 5))}%` }}
            />
          </div>
        </div>

        {/* Draw Winner Action Card */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/40 border border-amber-500/30 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              إجراء السحب
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
          </div>

          <div className="my-3 space-y-1">
            <h3 className="font-extrabold text-white text-lg">
              {currentContest.winner ? 'تم اختيار فائز' : 'سحب عشوائي ذكي'}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {currentContest.winner 
                ? `الفائز الحالي: ${currentContest.winner.displayUsername}`
                : 'بدء الرول الحركي واختيار فائز عشوائي بنزاهة تامة'}
            </p>
          </div>

          <button
            id="btn-draw-winner"
            onClick={() => setIsDrawModalOpen(true)}
            disabled={participants.length === 0}
            className={`w-full py-3 px-4 rounded-xl font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
              participants.length === 0
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 shadow-amber-500/20 hover:scale-[1.02] active:scale-[0.98]'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>{currentContest.winner ? 'عرض / إعادة السحب' : 'إجراء السحب الآن 🎲'}</span>
          </button>
        </div>

        {/* Start New Giveaway Action Card */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-indigo-500/30 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
              إعادة ضبط المسابقة
            </span>
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <RotateCcw className="w-5 h-5" />
            </div>
          </div>

          <div className="my-3 space-y-1">
            <h3 className="font-extrabold text-white text-lg">
              بدء مسابقة جديدة
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              تصفير العداد وقائمة المشتركين ليتمكن الجميع من المشاركة من جديد.
            </p>
          </div>

          <button
            id="btn-start-new-contest"
            onClick={() => setShowNewContestModal(true)}
            className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white shadow-lg shadow-indigo-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>بدء مسابقة جديدة 🔄</span>
          </button>
        </div>

      </div>

      {/* Participants Table & Tabs Section */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
        
        {/* Tab & Filter Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          
          {/* Sub Tabs */}
          <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              id="subtab-participants"
              onClick={() => setActiveAdminTab('participants')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
                activeAdminTab === 'participants'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>المشاركون الحاليون ({participants.length})</span>
            </button>

            <button
              id="subtab-history"
              onClick={() => setActiveAdminTab('history')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
                activeAdminTab === 'history'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <History className="w-4 h-4" />
              <span>أرشيف السحوبات ({history.length})</span>
            </button>
          </div>

          {/* Table Actions (Search + Export) */}
          {activeAdminTab === 'participants' && (
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {/* Search */}
              <div className="relative flex-1 md:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="بحث عن يوزر أو تذكرة..."
                  className="w-full pr-9 pl-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-sky-500 outline-none"
                />
              </div>

              {/* Copy list */}
              <button
                id="btn-copy-list"
                onClick={handleCopyList}
                disabled={participants.length === 0}
                className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-40"
                title="نسخ جميع اليوزرات"
              >
                {copiedNotification ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span className="hidden sm:inline">
                  {copiedNotification ? 'تم النسخ!' : 'نسخ القائمة'}
                </span>
              </button>

              {/* Export CSV */}
              <button
                id="btn-export-csv"
                onClick={handleExportCSV}
                disabled={participants.length === 0}
                className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-40"
                title="تصدير ملف CSV"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span className="hidden sm:inline">تصدير CSV</span>
              </button>
            </div>
          )}

        </div>

        {/* Participants Content */}
        {activeAdminTab === 'participants' ? (
          <div>
            {participants.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-slate-800/80 text-slate-500 flex items-center justify-center mx-auto">
                  <Users className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold text-slate-300">لا يوجد مشاركون في المسابقة الحالية بعد</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  قم بمشاركة رابط المسابقة مع المتابعين على قناتك بالتليجرام لبدء تسجيل المشاركات فوراً!
                </p>
                <button
                  onClick={addSampleParticipants}
                  className="mt-2 text-xs text-sky-400 hover:underline font-bold"
                >
                  + تجربة إضافة 10 مشاركين وهميين للاختبار
                </button>
              </div>
            ) : filteredParticipants.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                لا توجد نتائج مطابقة لبحثك عن &quot;{searchQuery}&quot;
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold">
                      <th className="pb-3 pr-4"># التذكرة</th>
                      <th className="pb-3 px-4">يوزر التلغرام</th>
                      <th className="pb-3 px-4">وقت التسجيل</th>
                      <th className="pb-3 px-4">الحالة</th>
                      <th className="pb-3 pl-4 text-left">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-sm font-medium">
                    {filteredParticipants.map((p) => {
                      const isWinner = currentContest.winner?.id === p.id;
                      return (
                        <tr 
                          key={p.id} 
                          className={`hover:bg-slate-800/40 transition-colors ${
                            isWinner ? 'bg-amber-500/10' : ''
                          }`}
                        >
                          {/* Ticket Number */}
                          <td className="py-3.5 pr-4 font-mono font-bold text-sky-400">
                            #{p.ticketNumber}
                          </td>

                          {/* Telegram Username */}
                          <td className="py-3.5 px-4 font-mono text-white">
                            <div className="flex items-center gap-2">
                              <span>{p.displayUsername}</span>
                              <a
                                href={`https://t.me/${p.username}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-slate-500 hover:text-sky-400 p-1"
                                title="مراسلة على التليجرام"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </td>

                          {/* Registered Time */}
                          <td className="py-3.5 px-4 text-xs text-slate-400">
                            {new Date(p.enteredAt).toLocaleTimeString('ar-SA', {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            })}
                          </td>

                          {/* Status Badge */}
                          <td className="py-3.5 px-4">
                            {isWinner ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                <Trophy className="w-3 h-3" />
                                الفائز
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                <CheckCircle2 className="w-3 h-3" />
                                مؤهل للسحب
                              </span>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 pl-4 text-left">
                            <button
                              onClick={() => setDeletingId(p.id)}
                              className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                              title="استبعاد هذا المشترك"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          /* Archive / History Section */
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-white text-sm">سجل المسابقات والسحوبات المكتملة</h4>
              {history.length > 0 && (
                <button
                  onClick={clearHistory}
                  className="text-xs text-rose-400 hover:underline"
                >
                  مسح الأرشيف
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-xs">
                لا توجد مسابقات سابقة مؤرشفة حتى الآن.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {history.map((item) => (
                  <div key={item.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <h5 className="font-bold text-white text-sm">{item.title}</h5>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 font-mono">
                        {item.totalParticipants} مشارك
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">الجائزة: {item.prize}</p>
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between text-xs">
                      <span className="text-amber-300 font-bold flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5" />
                        الفائز: {item.winner.displayUsername}
                      </span>
                      <span className="font-mono text-slate-400">تذكرة #{item.winner.ticketNumber}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {deletingId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-white text-base">هل أنت متأكد من استبعاد هذا المشترك؟</h3>
              <p className="text-xs text-slate-400">
                سيتم حذف هذا اليوزر من قائمة السحب الحالية وإعادة ترقيم التذاكر.
              </p>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setDeletingId(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={() => {
                    removeParticipant(deletingId);
                    setDeletingId(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors"
                >
                  تأكيد الحذف
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Start New Contest */}
      <AnimatePresence>
        {showNewContestModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5"
            >
              <div className="space-y-1 text-center">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-2">
                  <RotateCcw className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-extrabold text-white">بدء مسابقة جديدة</h3>
                <p className="text-xs text-slate-400">
                  سيتم تصفير العداد والقائمة وأرشفة المسابقة الحالية تلقائياً.
                </p>
              </div>

              <form onSubmit={handleConfirmNewContest} className="space-y-4 text-right">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">عنوان المسابقة</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="سحب تلغرام الأسبوعي 🎁"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">تفاصيل الجائزة</label>
                  <input
                    type="text"
                    value={newPrize}
                    onChange={(e) => setNewPrize(e.target.value)}
                    placeholder="اشتراك بريميوم 3 أشهر"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">اسم القناة</label>
                  <input
                    type="text"
                    value={newChannel}
                    onChange={(e) => setNewChannel(e.target.value)}
                    placeholder="@ExooOfficial"
                    dir="ltr"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowNewContestModal(false)}
                    className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/20"
                  >
                    تأكيد وبدء المسابقة
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Edit Contest Settings */}
      <AnimatePresence>
        {showSettingsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-5"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-bold text-white text-base">تعديل بيانات المسابقة الحالية</h3>
                <button
                  onClick={() => setShowSettingsModal(false)}
                  className="text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-right">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">عنوان المسابقة</label>
                  <input
                    type="text"
                    defaultValue={currentContest.title}
                    id="edit-contest-title"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-sky-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">الجائزة</label>
                  <input
                    type="text"
                    defaultValue={currentContest.prize}
                    id="edit-contest-prize"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-sky-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">اسم القناة</label>
                  <input
                    type="text"
                    defaultValue={currentContest.channelName}
                    id="edit-contest-channel"
                    dir="ltr"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono text-sm outline-none focus:border-sky-500"
                  />
                </div>

                <button
                  onClick={() => {
                    const titleEl = document.getElementById('edit-contest-title') as HTMLInputElement;
                    const prizeEl = document.getElementById('edit-contest-prize') as HTMLInputElement;
                    const channelEl = document.getElementById('edit-contest-channel') as HTMLInputElement;

                    updateContestSettings({
                      title: titleEl?.value || currentContest.title,
                      prize: prizeEl?.value || currentContest.prize,
                      channelName: channelEl?.value || currentContest.channelName,
                    });
                    setShowSettingsModal(false);
                  }}
                  className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition-colors"
                >
                  حفظ التعديلات
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Draw Winner Interactive Modal */}
      <DrawWinnerModal
        isOpen={isDrawModalOpen}
        onClose={() => setIsDrawModalOpen(false)}
      />

    </div>
  );
};
