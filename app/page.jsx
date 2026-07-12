'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Megaphone, Search, Plus, Loader2, Map, LayoutGrid, LogIn, LogOut, ShieldCheck, Navigation } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import { CATEGORIES, CITIES, randomRotate, randomAccent, distanceKm } from '@/lib/constants';
import FlyerCard from '@/components/FlyerCard';
import DetailModal from '@/components/DetailModal';
import FormModal from '@/components/FormModal';
import AuthModal from '@/components/AuthModal';

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false });

export default function HomePage() {
  const { user, profile, loading: authLoading } = useAuth();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [city, setCity] = useState('همه شهرها');
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // newest | nearest
  const [myLocation, setMyLocation] = useState(null);
  const [view, setView] = useState('grid'); // grid | map
  const [showForm, setShowForm] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchListings();
  }, []);

  async function fetchListings() {
    setLoading(true);
    setErrorMsg('');
    try {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setListings((data || []).map((row) => ({ ...row, rotate: row.rotate ?? 0 })));
    } catch (e) {
      setErrorMsg('اتصال به دیتابیس برقرار نشد. فایل .env.local رو چک کن.');
      setListings([]);
    } finally {
      setLoading(false);
    }
  }

  function openAddForm() {
    if (!user) {
      setShowAuth(true);
      return;
    }
    setShowForm(true);
  }

  async function handleAdd(formData) {
    setSaving(true);
    try {
      const newRow = { ...formData, user_id: user.id, accent: randomAccent(), rotate: randomRotate() };
      const { data, error } = await supabase.from('listings').insert(newRow).select();
      if (error) throw error;
      if (data && data[0]) setListings((prev) => [data[0], ...prev]);
      setShowForm(false);
    } catch (e) {
      setErrorMsg('ثبت آگهی با خطا مواجه شد. دوباره امتحان کن.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      const { error } = await supabase.from('listings').delete().eq('id', id);
      if (error) throw error;
      setListings((prev) => prev.filter((l) => l.id !== id));
    } catch (e) {
      setErrorMsg('حذف آگهی با خطا مواجه شد.');
    } finally {
      setSelected(null);
    }
  }

  function handleNearMe() {
    if (!navigator.geolocation) {
      setErrorMsg('مرورگرت از موقعیت مکانی پشتیبانی نمی‌کنه.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMyLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setSortBy('nearest');
      },
      () => setErrorMsg('دسترسی به موقعیت مکانی رد شد.')
    );
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  const filtered = useMemo(() => {
    let list = listings.filter((l) => {
      if (city !== 'همه شهرها' && l.city !== city) return false;
      if (category !== 'all' && l.category !== category) return false;
      if (query && !(l.title.includes(query) || l.description.includes(query))) return false;
      return true;
    });

    if (sortBy === 'nearest' && myLocation) {
      list = [...list]
        .filter((l) => l.lat && l.lng)
        .map((l) => ({ ...l, _dist: distanceKm(myLocation.lat, myLocation.lng, l.lat, l.lng) }))
        .sort((a, b) => a._dist - b._dist);
    }

    return list;
  }, [listings, city, category, query, sortBy, myLocation]);

  const canDelete = (item) => user && (user.id === item.user_id || profile?.is_admin);

  return (
    <div className="min-h-screen bg-ink">
      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur px-4 sm:px-8 py-4 flex flex-wrap items-center gap-3 justify-between bg-ink/95 border-b border-inkSoft">
        <div className="flex items-center gap-2">
          <Megaphone size={22} className="text-amber" />
          <span className="text-xl font-display text-paper">بیلبورد تفریحات</span>
        </div>

        <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-md">
          <div className="relative flex-1">
            <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 text-paper" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در آگهی‌ها..."
              className="w-full pr-9 pl-3 py-2 text-sm rounded-md outline-none bg-inkSoft text-paper placeholder:text-paper/50"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!authLoading && user ? (
            <>
              {profile?.is_admin && (
                <Link
                  href="/admin"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-inkSoft text-paper"
                >
                  <ShieldCheck size={14} /> پنل مدیریت
                </Link>
              )}
              <span className="text-xs text-paper opacity-70 hidden sm:inline">
                {profile?.display_name || user.email}
              </span>
              <button onClick={handleLogout} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-inkSoft text-paper">
                <LogOut size={14} /> خروج
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowAuth(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-inkSoft text-paper"
            >
              <LogIn size={14} /> ورود / ثبت‌نام
            </button>
          )}

          <button
            onClick={openAddForm}
            className="flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-semibold whitespace-nowrap bg-amber text-ink"
          >
            <Plus size={16} /> ثبت آگهی
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="px-4 sm:px-8 pt-10 pb-8 text-center">
        <h1 className="text-3xl sm:text-4xl mb-3 font-display text-paper">
          هر شهر، یه بیلبورد پر از تفریح
        </h1>
        <p className="text-sm sm:text-base opacity-70 max-w-xl mx-auto text-paper">
          تور، ایونت، سرگرمی یا مکان تفریحی جدید پیدا کردی؟ اینجا با بقیه شهر به اشتراک بذار.
        </p>
      </section>

      {/* Filters */}
      <section className="px-4 sm:px-8 pb-6 flex flex-wrap items-center gap-3">
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="px-3 py-2 text-sm rounded-md outline-none bg-inkSoft text-paper"
        >
          <option>همه شهرها</option>
          {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <select
          value={sortBy}
          onChange={(e) => e.target.value === 'nearest' ? handleNearMe() : setSortBy('newest')}
          className="px-3 py-2 text-sm rounded-md outline-none bg-inkSoft text-paper"
        >
          <option value="newest">جدیدترین</option>
          <option value="nearest">نزدیک‌ترین به من</option>
        </select>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategory('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border border-inkSoft ${
              category === 'all' ? 'bg-paper text-ink' : 'bg-transparent text-paper'
            }`}
          >
            همه
          </button>
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            const active = category === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-inkSoft ${
                  active ? 'bg-paper text-ink' : 'bg-transparent text-paper'
                }`}
              >
                <Icon size={13} /> {c.label}
              </button>
            );
          })}
        </div>

        <div className="flex gap-1 mr-auto bg-inkSoft rounded-md p-1">
          <button
            onClick={() => setView('grid')}
            className={`p-1.5 rounded ${view === 'grid' ? 'bg-paper text-ink' : 'text-paper'}`}
          >
            <LayoutGrid size={16} />
          </button>
          <button
            onClick={() => setView('map')}
            className={`p-1.5 rounded ${view === 'map' ? 'bg-paper text-ink' : 'text-paper'}`}
          >
            <Map size={16} />
          </button>
        </div>
      </section>

      {/* Board */}
      <main className="px-4 sm:px-8 pb-16">
        {loading ? (
          <div className="flex items-center justify-center py-24 text-paper">
            <Loader2 className="animate-spin" size={28} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 text-paper">
            <Megaphone size={32} className="mx-auto mb-3 opacity-50" />
            <p className="opacity-70 mb-4">هنوز آگهی‌ای اینجا نیست. اولین نفر باش!</p>
            <button onClick={openAddForm} className="px-4 py-2 rounded-md text-sm font-semibold bg-amber text-ink">
              ثبت آگهی
            </button>
          </div>
        ) : view === 'map' ? (
          <MapView listings={filtered} center={myLocation ? [myLocation.lat, myLocation.lng] : null} onOpen={setSelected} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10 pt-4">
            {filtered.map((item) => (
              <FlyerCard key={item.id} item={item} onOpen={setSelected} />
            ))}
          </div>
        )}

        {errorMsg && <p className="text-center text-xs mt-6 opacity-70 text-rose">{errorMsg}</p>}
      </main>

      {selected && (
        <DetailModal
          item={selected}
          onClose={() => setSelected(null)}
          onDelete={handleDelete}
          canDelete={canDelete(selected)}
        />
      )}
      {showForm && (
        <FormModal onClose={() => setShowForm(false)} onSubmit={handleAdd} saving={saving} userId={user?.id} />
      )}
      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onSuccess={() => {
            setShowAuth(false);
            setShowForm(true);
          }}
        />
      )}
    </div>
  );
}
