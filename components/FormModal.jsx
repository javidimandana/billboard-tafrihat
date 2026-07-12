'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { X, Loader2, Megaphone, ImagePlus } from 'lucide-react';
import { CATEGORIES, CITIES, CITY_COORDS } from '@/lib/constants';
import { supabase } from '@/lib/supabase';

const LocationPicker = dynamic(() => import('./LocationPicker'), { ssr: false });

export default function FormModal({ onClose, onSubmit, saving, userId }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState(CITIES[0]);
  const [category, setCategory] = useState('tour');
  const [date, setDate] = useState('');
  const [contact, setContact] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [coords, setCoords] = useState(CITY_COORDS[CITIES[0]]);

  const canSubmit = title.trim() && description.trim() && city;

  function handleCityChange(newCity) {
    setCity(newCity);
    setCoords(CITY_COORDS[newCity] || CITY_COORDS[CITIES[0]]);
  }

  function handleImagePick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit() {
    setError('');
    let imageUrl = null;

    if (imageFile) {
      setUploading(true);
      try {
        const ext = imageFile.name.split('.').pop();
        const path = `${userId}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from('listing-images').upload(path, imageFile);
        if (uploadErr) throw uploadErr;
        const { data: publicUrlData } = supabase.storage.from('listing-images').getPublicUrl(path);
        imageUrl = publicUrlData.publicUrl;
      } catch (e) {
        setError('آپلود عکس با خطا مواجه شد. بدون عکس ادامه بده یا دوباره امتحان کن.');
        setUploading(false);
        return;
      }
      setUploading(false);
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      city,
      category,
      date: date.trim(),
      contact: contact.trim(),
      image_url: imageUrl,
      lat: coords?.lat || null,
      lng: coords?.lng || null,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10,10,20,0.65)' }}
      onClick={onClose}
    >
      <div
        className="max-w-lg w-full p-6 relative max-h-[85vh] overflow-y-auto bg-paper text-charcoal"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 left-4 opacity-60 hover:opacity-100">
          <X size={20} />
        </button>

        <h2 className="text-2xl mb-5 font-display">ثبت آگهی تازه</h2>

        <label className="block text-sm mb-1.5 font-medium">عنوان</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="مثلا: تور یک‌روزه غار..."
          className="w-full px-3 py-2 mb-4 text-sm outline-none bg-white border border-paperShade"
        />

        <label className="block text-sm mb-1.5 font-medium">توضیحات</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="کمی درباره این تفریح یا رویداد بنویس..."
          className="w-full px-3 py-2 mb-4 text-sm outline-none resize-none bg-white border border-paperShade"
        />

        <label className="block text-sm mb-1.5 font-medium">عکس آگهی (اختیاری)</label>
        <label className="flex items-center gap-2 px-3 py-2 mb-4 text-sm cursor-pointer bg-white border border-paperShade w-fit">
          <ImagePlus size={16} />
          {imageFile ? 'تغییر عکس' : 'انتخاب عکس'}
          <input type="file" accept="image/*" onChange={handleImagePick} className="hidden" />
        </label>
        {imagePreview && (
          <img src={imagePreview} alt="پیش‌نمایش" className="w-full h-32 object-cover mb-4 border border-paperShade" />
        )}

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-sm mb-1.5 font-medium">شهر</label>
            <select
              value={city}
              onChange={(e) => handleCityChange(e.target.value)}
              className="w-full px-3 py-2 text-sm outline-none bg-white border border-paperShade"
            >
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1.5 font-medium">تاریخ (اختیاری)</label>
            <input
              value={date}
              onChange={(e) => setDate(e.target.value)}
              placeholder="مثلا: هر جمعه"
              className="w-full px-3 py-2 text-sm outline-none bg-white border border-paperShade"
            />
          </div>
        </div>

        <label className="block text-sm mb-1.5 font-medium">موقعیت دقیق روی نقشه (اختیاری — رو نقشه کلیک کن یا پین رو جابجا کن)</label>
        <div className="mb-4">
          {coords && <LocationPicker lat={coords.lat} lng={coords.lng} onChange={(lat, lng) => setCoords({ lat, lng })} />}
        </div>

        <label className="block text-sm mb-1.5 font-medium">دسته‌بندی</label>
        <div className="flex flex-wrap gap-2 mb-4">
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            const active = category === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors border ${
                  active ? 'bg-ink text-paper border-ink' : 'bg-white text-charcoal border-paperShade'
                }`}
              >
                <Icon size={13} /> {c.label}
              </button>
            );
          })}
        </div>

        <label className="block text-sm mb-1.5 font-medium">راه ارتباطی (اختیاری)</label>
        <input
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="آیدی اینستاگرام یا شماره تماس"
          className="w-full px-3 py-2 mb-4 text-sm outline-none bg-white border border-paperShade"
        />

        {error && <p className="text-xs mb-3 text-rose">{error}</p>}

        <button
          disabled={!canSubmit || saving || uploading}
          onClick={handleSubmit}
          className="w-full py-3 flex items-center justify-center gap-2 font-semibold text-sm transition-opacity bg-ink text-paper disabled:opacity-50"
        >
          {saving || uploading ? <Loader2 size={16} className="animate-spin" /> : <Megaphone size={16} />}
          {uploading ? 'در حال آپلود عکس...' : saving ? 'در حال ثبت...' : 'ثبت آگهی روی بیلبورد'}
        </button>
      </div>
    </div>
  );
}
