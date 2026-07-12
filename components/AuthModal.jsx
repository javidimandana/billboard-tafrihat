'use client';

import { useState } from 'react';
import { X, Loader2, LogIn, UserPlus } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function AuthModal({ onClose, onSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function handleSubmit() {
    setError('');
    setNotice('');
    if (!email.trim() || !password.trim()) {
      setError('ایمیل و رمز عبور رو وارد کن.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        onSuccess();
      } else {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { display_name: displayName.trim() || email } },
        });
        if (err) throw err;
        setNotice('ثبت‌نام انجام شد! اگه تایید ایمیل فعال باشه، یه لینک براش فرستاده میشه.');
      }
    } catch (e) {
      setError(e.message === 'Invalid login credentials' ? 'ایمیل یا رمز عبور اشتباهه.' : e.message || 'خطایی پیش اومد.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10,10,20,0.65)' }}
      onClick={onClose}
    >
      <div
        className="max-w-sm w-full p-6 relative bg-paper text-charcoal"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 left-4 opacity-60 hover:opacity-100">
          <X size={20} />
        </button>

        <div className="flex gap-2 mb-5">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 py-2 text-sm font-semibold rounded-md flex items-center justify-center gap-1.5 ${
              mode === 'login' ? 'bg-ink text-paper' : 'bg-white text-charcoal border border-paperShade'
            }`}
          >
            <LogIn size={14} /> ورود
          </button>
          <button
            onClick={() => setMode('signup')}
            className={`flex-1 py-2 text-sm font-semibold rounded-md flex items-center justify-center gap-1.5 ${
              mode === 'signup' ? 'bg-ink text-paper' : 'bg-white text-charcoal border border-paperShade'
            }`}
          >
            <UserPlus size={14} /> ثبت‌نام
          </button>
        </div>

        {mode === 'signup' && (
          <>
            <label className="block text-sm mb-1.5 font-medium">اسم نمایشی</label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="مثلا: علی رضایی"
              className="w-full px-3 py-2 mb-4 text-sm outline-none bg-white border border-paperShade"
            />
          </>
        )}

        <label className="block text-sm mb-1.5 font-medium">ایمیل</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full px-3 py-2 mb-4 text-sm outline-none bg-white border border-paperShade"
        />

        <label className="block text-sm mb-1.5 font-medium">رمز عبور</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="حداقل ۶ کاراکتر"
          className="w-full px-3 py-2 mb-4 text-sm outline-none bg-white border border-paperShade"
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        />

        {error && <p className="text-xs mb-3 text-rose">{error}</p>}
        {notice && <p className="text-xs mb-3 text-teal">{notice}</p>}

        <button
          disabled={loading}
          onClick={handleSubmit}
          className="w-full py-3 flex items-center justify-center gap-2 font-semibold text-sm bg-ink text-paper disabled:opacity-50"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : mode === 'login' ? <LogIn size={16} /> : <UserPlus size={16} />}
          {loading ? 'در حال پردازش...' : mode === 'login' ? 'ورود' : 'ساخت حساب'}
        </button>
      </div>
    </div>
  );
}
