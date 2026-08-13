import React, { useState } from 'react';
import { useGiveaway } from '../context/GiveawayContext';
import { Participant } from '../types';
import { 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Trophy, 
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Ticket,
  Lock,
  Radio
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { playWinnerFanfare } from '../lib/audio';

export const ParticipantView: React.FC = () => {
  const { 
    currentContest, 
    participants, 
    addParticipant, 
    mySavedEntry 
  } = useGiveaway();

  const [usernameInput, setUsernameInput] = useState('');
  const [submissionStatus, setSubmissionStatus] = useState<{
    type: 'idle' | 'success' | 'duplicate' | 'error';
    message: string;
    participant?: Participant;
  }>({ type: 'idle', message: '' });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Clean username preview
  const cleanedPreview = usernameInput.trim().replace(/^@+/, '');

  // Active confirmed participant for this user (either saved locally or in state)
  const activeEntry: Participant | null = 
    submissionStatus.participant || mySavedEntry;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameInput.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const result = addParticipant(usernameInput);

      if (result.success && result.participant) {
        setSubmissionStatus({
          type: 'success',
          message: result.message,
          participant: result.participant,
        });
        setUsernameInput('');
        
        // Confetti celebration
        confetti({
          particleCount: 75,
          spread: 70,
          origin: { y: 0.65 },
          colors: ['#38bdf8', '#818cf8', '#34d399', '#f59e0b'],
        });
        playWinnerFanfare();
      } else if (result.alreadyExists && result.participant) {
        setSubmissionStatus({
          type: 'duplicate',
          message: result.message,
          participant: result.participant,
        });
      } else {
        setSubmissionStatus({
          type: 'error',
          message: result.message || 'حدث خطأ أثناء التسجيل، يرجى المحاولة مرة أخرى',
        });
      }
      setIsSubmitting(false);
    }, 300);
  };

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-6">
      
      {/* Winner Announcement Banner (Only if giveaway is finished) */}
      {currentContest.status === 'completed' && currentContest.winner && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-amber-500/20 to-slate-900 border border-amber-500/40 p-6 text-center shadow-2xl space-y-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center mx-auto border border-amber-500/30">
            <Trophy className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-amber-300">
              تم إعلان الفائز في السحب!
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              مبروك للفائز صاحب التذكرة رقم #{currentContest.winner.ticketNumber}
            </p>
          </div>

          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-slate-950/90 border border-amber-500/40 shadow-inner">
            <span className="text-lg sm:text-xl font-black font-mono text-amber-400">
              {currentContest.winner.displayUsername}
            </span>
            <a
              href={`https://t.me/${currentContest.winner.username}`}
              target="_blank"
              rel="noreferrer"
              className="p-1.5 rounded-lg bg-sky-500/20 text-sky-300 hover:bg-sky-500/30 transition-colors"
              title="فتح الحساب على تليجرام"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </motion.div>
      )}

      {/* Main Clean Card */}
      <div className="relative rounded-3xl bg-slate-900/90 border border-slate-800/90 shadow-2xl p-6 sm:p-8 backdrop-blur-md overflow-hidden">
        
        {/* Subtle background glow */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Minimal Header */}
        <div className="text-center space-y-2 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center mx-auto shadow-lg shadow-sky-900/30 border border-white/20 mb-3">
            <Send className="w-8 h-8 text-white rotate-180" />
          </div>
          
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            المشاركة في السحب
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto">
            أدخل اسم مستخدم التلغرام الخاص بك للانضمام إلى السحب التفاعلي
          </p>
        </div>

        {/* CASE 1: USER IS ALREADY PARTICIPATING (Device Saved or Registered) */}
        {activeEntry ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            {/* Status Card */}
            <div className="rounded-2xl bg-gradient-to-b from-emerald-950/60 to-slate-950 border border-emerald-500/40 p-6 text-center space-y-4 shadow-xl">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="font-extrabold text-xl text-emerald-300">
                  أنت مشارك في هذا السحب بالفعل!
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  تم حفظ بياناتك بنجاح ولا يمكن إعادة التسجيل أكثر من مرة في نفس السحب.
                </p>
              </div>

              {/* Confirmed Ticket Details */}
              <div className="bg-slate-900/90 rounded-2xl p-4 border border-emerald-500/30 flex items-center justify-between shadow-inner">
                <div className="text-right">
                  <span className="text-[11px] text-slate-400 font-medium block">اليوزر المسجل</span>
                  <span className="font-mono font-extrabold text-white text-base sm:text-lg">
                    {activeEntry.displayUsername}
                  </span>
                </div>
                <div className="bg-emerald-500/10 px-3.5 py-1.5 rounded-xl border border-emerald-500/30 text-left">
                  <span className="text-[11px] text-emerald-400 font-medium block">رقم التذكرة</span>
                  <span className="font-mono font-black text-emerald-300 text-lg">
                    #{activeEntry.ticketNumber}
                  </span>
                </div>
              </div>

              {/* Status Note */}
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 bg-slate-900/50 py-2 px-3 rounded-xl border border-slate-800">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>حسابك مثبت في قائمة السحب، انتظر إعلان النتائج</span>
              </div>
            </div>
          </motion.div>
        ) : currentContest.status === 'paused' ? (
          /* CASE 2: CONTEST PAUSED */
          <div className="text-center p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 space-y-2">
            <AlertCircle className="w-8 h-8 mx-auto text-amber-400" />
            <h3 className="font-bold text-lg">استقبال المشاركات متوقف مؤقتاً</h3>
            <p className="text-xs text-amber-200/80">
              تم إيقاف التسجيل حالياً، يرجى المحاولة في وقت لاحق.
            </p>
          </div>
        ) : currentContest.status === 'completed' ? (
          /* CASE 3: CONTEST COMPLETED */
          <div className="text-center p-6 rounded-2xl bg-slate-950 border border-slate-800 text-slate-300 space-y-2">
            <Trophy className="w-8 h-8 mx-auto text-amber-400" />
            <h3 className="font-bold text-lg text-white">انتهت هذه المسابقة</h3>
            <p className="text-xs text-slate-400">
              تم إجراء السحب وإعلان الفائز أعلاه. انتظر المسابقة القادمة للمشاركة!
            </p>
          </div>
        ) : (
          /* CASE 4: REGISTRATION FORM */
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label 
                htmlFor="telegram-username-input" 
                className="block text-sm font-bold text-slate-200 text-right"
              >
                اسم مستخدم التلغرام (Telegram Username)
              </label>
              
              <div className="relative flex items-center">
                <div className="absolute right-3.5 text-slate-400 font-mono text-lg font-bold pointer-events-none">
                  @
                </div>
                <input
                  id="telegram-username-input"
                  type="text"
                  value={usernameInput}
                  onChange={(e) => {
                    setUsernameInput(e.target.value);
                    if (submissionStatus.type !== 'idle') {
                      setSubmissionStatus({ type: 'idle', message: '' });
                    }
                  }}
                  placeholder="ex: mohammed_ali"
                  dir="ltr"
                  className="w-full pr-10 pl-4 py-3.5 bg-slate-950 border border-slate-700 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 rounded-2xl text-white font-mono text-base placeholder:text-slate-600 transition-all outline-none"
                  required
                  autoFocus
                />
              </div>

              {cleanedPreview && (
                <p className="text-xs text-slate-400 flex items-center justify-between px-1">
                  <span>سيتم التسجيل باسم:</span>
                  <span className="font-mono font-bold text-sky-400 dir-ltr">
                    @{cleanedPreview}
                  </span>
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              id="btn-submit-entry"
              type="submit"
              disabled={isSubmitting || !cleanedPreview}
              className={`w-full py-4 px-6 rounded-2xl font-extrabold text-base flex items-center justify-center gap-2 transition-all duration-200 shadow-xl ${
                !cleanedPreview || isSubmitting
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                  : 'bg-gradient-to-r from-sky-500 via-indigo-600 to-sky-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-sky-600/25 hover:scale-[1.01] active:scale-[0.99] cursor-pointer'
              }`}
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="w-5 h-5 rotate-180" />
                  <span>مشاركة في السحب</span>
                </>
              )}
            </button>

            {/* Error alerts */}
            <AnimatePresence mode="wait">
              {submissionStatus.type === 'error' && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl bg-rose-950/50 border border-rose-500/30 p-3.5 text-center text-rose-300 text-xs flex items-center justify-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{submissionStatus.message}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        )}

        {/* Minimal Single Rule Note */}
        <div className="mt-8 pt-6 border-t border-slate-800/80 flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>يُسمح بدخول واحد فقط لكل مستخدم لضمان الشفافية والعدالة</span>
        </div>

      </div>

    </div>
  );
};
