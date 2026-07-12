'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Trash2, ArrowRight, Loader2, Users, ListChecks, MapPin } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { catMeta } from '@/lib/constants';

export default function AdminPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const [listings, setListings] = useState([]);
  const [userCount, setUserCount] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user && profile?.is_admin) {
      loadData();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, user, profile]);

  async function loadData() {
    setLoading(true);
    const { data: listingData } = await supabase
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false });
    setListings(listingData || []);

    const { count } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
    setUserCount(count);
    setLoading(false);
  }

  async function handleDelete(id) {
    const { error } = await supabase.from('listings').delete().eq('id', id);
    if (!error) setListings((prev) => prev.filter((l) => l.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center text-paper">
        <Loader2 className="animate-spin" size={28} />
      </div>
    );
  }

  if (!user || !profile?.is_admin) {
    return (
      <div className="min-h-screen bg-ink flex flex-col items-center justify-center text-paper gap-4 p-6 text-center">
        <ShieldCheck size={32} className="opacity-50" />
        <p className="opacity-70">این بخش فقط برای مدیرهای سایته.</p>
        <Link href="/" className="text-amber text-sm flex items-center gap-1.5">
          <ArrowRight size={14} /> برگشت به بیلبورد
        </Link>
      </div>
    );
  }

  const cityCounts = listings.reduce((acc, l) => {
    acc[l.city] = (acc[l.city] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-ink text-paper">
      <header className="px-4 sm:px-8 py-4 flex items-center justify-between border-b border-inkSoft">
        <div className="flex items-center gap-2">
          <ShieldCheck size={20} className="text-amber" />
          <span className="text-lg font-display">پنل مدیریت</span>
        </div>
        <Link href="/" className="text-sm flex items-center gap-1.5 opacity-70 hover:opacity-100">
          <ArrowRight size={14} /> برگشت به بیلبورد
        </Link>
      </header>

      <main className="px-4 sm:px-8 py-8 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="p-4 bg-inkSoft rounded-md flex items-center gap-3">
            <ListChecks className="text-amber" />
            <div>
              <p className="text-2xl font-bold">{listings.length}</p>
              <p className="text-xs opacity-70">کل آگهی‌ها</p>
            </div>
          </div>
          <div className="p-4 bg-inkSoft rounded-md flex items-center gap-3">
            <Users className="text-amber" />
            <div>
              <p className="text-2xl font-bold">{userCount ?? '—'}</p>
              <p className="text-xs opacity-70">کاربر ثبت‌نامی</p>
            </div>
          </div>
          <div className="p-4 bg-inkSoft rounded-md flex items-center gap-3">
            <MapPin className="text-amber" />
            <div>
              <p className="text-2xl font-bold">{Object.keys(cityCounts).length}</p>
              <p className="text-xs opacity-70">شهر فعال</p>
            </div>
          </div>
        </div>

        <h2 className="text-lg font-display mb-4">همه آگهی‌ها</h2>
        <div className="space-y-2">
          {listings.map((l) => (
            <div key={l.id} className="flex items-center justify-between gap-3 p-3 bg-inkSoft rounded-md text-sm">
              <div className="min-w-0">
                <p className="font-medium truncate">{l.title}</p>
                <p className="text-xs opacity-60">{catMeta(l.category).label} · {l.city}</p>
              </div>
              <button
                onClick={() => handleDelete(l.id)}
                className="p-2 rounded-md hover:bg-rose/20 text-rose shrink-0"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          {listings.length === 0 && <p className="text-sm opacity-60">هنوز آگهی‌ای ثبت نشده.</p>}
        </div>
      </main>
    </div>
  );
}
