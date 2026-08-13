import React, { useState, useEffect, useRef } from 'react';
import { useGiveaway } from '../context/GiveawayContext';
import { Participant } from '../types';
import { Trophy, Sparkles, RotateCw, CheckCircle2, ExternalLink, X, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { playTickSound, playWinnerFanfare } from '../lib/audio';

interface DrawWinnerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DrawWinnerModal: React.FC<DrawWinnerModalProps> = ({ isOpen, onClose }) => {
  const { participants, drawWinner, currentContest } = useGiveaway();

  const [isSpinning, setIsSpinning] = useState(false);
  const [displayCandidate, setDisplayCandidate] = useState<string>('');
  const [currentWinner, setCurrentWinner] = useState<Participant | null>(null);
  const [hasCompletedDraw, setHasCompletedDraw] = useState(false);

  const animationFrameRef = useRef<number | null>(null);

  // Trigger fireworks confetti
  const triggerConfettiCelebration = () => {
    const end = Date.now() + 3000;
    const colors = ['#f59e0b', '#38bdf8', '#818cf8', '#10b981', '#ec4899'];

    (function frame() {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    })();
  };

  const startDrawRoutine = async () => {
    if (participants.length === 0) return;

    setIsSpinning(true);
    setHasCompletedDraw(false);
    setCurrentWinner(null);

    let speed = 40; // ms
    let iterations = 0;
    const totalIterations = Math.max(35, Math.min(60, participants.length * 3));

    const rollStep = async () => {
      iterations++;
      const randomIdx = Math.floor(Math.random() * participants.length);
      setDisplayCandidate(participants[randomIdx].displayUsername);
      playTickSound();

      if (iterations < totalIterations) {
        // Gradually slow down near the end
        if (iterations > totalIterations - 12) {
          speed += 30;
        } else if (iterations > totalIterations - 5) {
          speed += 80;
        }
        setTimeout(rollStep, speed);
      } else {
        // Select real winner
        const selected = await drawWinner();
        if (selected) {
          setCurrentWinner(selected);
          setDisplayCandidate(selected.displayUsername);
          setIsSpinning(false);
          setHasCompletedDraw(true);
          playWinnerFanfare();
          triggerConfettiCelebration();
        } else {
          setIsSpinning(false);
        }
      }
    };

    rollStep();
  };

  useEffect(() => {
    if (isOpen) {
      if (currentContest.winner) {
        const found = participants.find(p => p.id === currentContest.winner?.id);
        if (found) {
          setCurrentWinner(found);
          setDisplayCandidate(found.displayUsername);
          setHasCompletedDraw(true);
        } else {
          startDrawRoutine();
        }
      } else {
        startDrawRoutine();
      }
    } else {
      setIsSpinning(false);
      setHasCompletedDraw(false);
      setCurrentWinner(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden text-center space-y-6"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isSpinning}
          className="absolute top-4 left-4 p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors disabled:opacity-30"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 shadow-xl shadow-amber-500/20 mb-2">
            <Trophy className={`w-9 h-9 ${isSpinning ? 'animate-spin-slow' : 'animate-bounce'}`} />
          </div>
          <h2 className="text-2xl font-black text-white">
            {isSpinning ? 'جاري اختيار الفائز عشوائياً...' : 'نتيجة السحب العشوائي 🏆'}
          </h2>
          <p className="text-xs text-slate-400">
            السحب بين {participants.length} مشارك في المسابقة الحالية
          </p>
        </div>

        {/* Slot / Roulette Display Box */}
        <div className="relative py-8 px-4 rounded-2xl bg-slate-950 border-2 border-slate-800 shadow-inner overflow-hidden">
          
          {/* Subtle glow */}
          <div className="absolute inset-0 bg-gradient-to-b from-sky-500/5 via-indigo-500/10 to-amber-500/5 pointer-events-none" />

          {isSpinning ? (
            <div className="space-y-3">
              <p className="text-xs text-slate-400 uppercase tracking-widest font-mono">
                ROLLING PARTICIPANTS
              </p>
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-sky-400 tracking-wider">
                {displayCandidate || '@...'}
              </div>
              <div className="flex justify-center gap-1">
                <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping"></span>
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping delay-100"></span>
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping delay-200"></span>
              </div>
            </div>
          ) : currentWinner ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-4"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>الفائز بالمسابقة</span>
              </div>

              <div className="text-3xl sm:text-4xl font-black font-mono text-yellow-300 drop-shadow-md">
                {currentWinner.displayUsername}
              </div>

              <div className="flex items-center justify-center gap-4 text-xs font-mono text-slate-300">
                <span className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800">
                  رقم التذكرة: <strong className="text-amber-400">#{currentWinner.ticketNumber}</strong>
                </span>
                <a
                  href={`https://t.me/${currentWinner.username}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-500/20 text-sky-300 hover:bg-sky-500/30 border border-sky-500/30 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>فتح الحساب</span>
                </a>
              </div>
            </motion.div>
          ) : (
            <div className="text-slate-400 text-sm">
              لا يوجد مشاركون مؤهلون للسحب حالياً.
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          
          {hasCompletedDraw && (
            <button
              id="btn-redraw-winner"
              onClick={startDrawRoutine}
              disabled={isSpinning}
              className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm flex items-center justify-center gap-2 border border-slate-700 transition-colors cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
              <span>إعادة السحب (Redraw)</span>
            </button>
          )}

          <button
            id="btn-confirm-winner"
            onClick={onClose}
            disabled={isSpinning}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>تأكيد واعتماد النتيجة</span>
          </button>

        </div>

      </motion.div>
    </div>
  );
};
