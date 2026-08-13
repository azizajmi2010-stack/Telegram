import React, { useState } from 'react';
import { useGiveaway } from '../context/GiveawayContext';
import { ShieldCheck, KeyRound, User, Eye, EyeOff, AlertCircle, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

export const AdminLogin: React.FC = () => {
  const { loginAdmin, setActiveTab } = useGiveaway();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      const success = loginAdmin(username, password);
      if (!success) {
        setError('بيانات الدخول غير صحيحة! يرجى التحقق من اسم المستخدم وكلمة السر.');
      }
      setIsLoading(false);
    }, 300);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md space-y-6"
      >
        {/* Header Icon */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center mx-auto shadow-lg shadow-orange-600/30 text-white">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">تسجيل دخول المنظم</h2>
          <p className="text-xs text-slate-400">
            لوحة تحكم إدارة السحوبات والتحكم بالمسابقة الحالية
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Username */}
          <div className="space-y-1.5 text-right">
            <label className="text-xs font-bold text-slate-300">اسم المستخدم</label>
            <div className="relative flex items-center">
              <div className="absolute right-3.5 text-slate-400 pointer-events-none">
                <User className="w-4 h-4" />
              </div>
              <input
                id="admin-username-input"
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError('');
                }}
                placeholder="أدخل اسم المستخدم (exoo)"
                dir="ltr"
                required
                className="w-full pr-10 pl-4 py-3 bg-slate-950 border border-slate-700 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 rounded-xl text-white font-mono text-sm placeholder:text-slate-600 transition-all outline-none"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5 text-right">
            <label className="text-xs font-bold text-slate-300">كلمة المرور</label>
            <div className="relative flex items-center">
              <div className="absolute right-3.5 text-slate-400 pointer-events-none">
                <KeyRound className="w-4 h-4" />
              </div>
              <input
                id="admin-password-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="أدخل كلمة المرور"
                dir="ltr"
                required
                className="w-full pr-10 pl-11 py-3 bg-slate-950 border border-slate-700 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 rounded-xl text-white font-mono text-sm placeholder:text-slate-600 transition-all outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 text-slate-400 hover:text-slate-200 p-1"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Submit Button */}
          <button
            id="btn-admin-login-submit"
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-6 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white shadow-lg shadow-orange-600/25 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <span>تسجيل الدخول للوحة الإدارة</span>
            )}
          </button>

          {/* Back to participant view */}
          <button
            type="button"
            onClick={() => setActiveTab('participant')}
            className="w-full py-2.5 text-xs text-slate-400 hover:text-white flex items-center justify-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>العودة لواجهة المشاركين</span>
          </button>
        </form>

        {/* Credentials Reminder */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-center text-xs text-slate-400 space-y-1">
          <p className="font-semibold text-slate-300">بيانات الحساب الافتراضية:</p>
          <p className="font-mono text-amber-400">اليوزر: <span className="underline">exoo</span> | الباسورد: <span className="underline">12</span></p>
        </div>

      </motion.div>
    </div>
  );
};
