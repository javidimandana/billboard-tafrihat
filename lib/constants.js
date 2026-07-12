import { Compass, Ticket, PartyPopper, MapPin } from 'lucide-react';

export const CATEGORIES = [
  { id: 'tour', label: 'تور', icon: Compass },
  { id: 'event', label: 'ایونت', icon: Ticket },
  { id: 'fun', label: 'سرگرمی', icon: PartyPopper },
  { id: 'place', label: 'مکان تفریحی', icon: MapPin },
];

export const CITIES = [
  'نیشابور', 'مشهد', 'تهران', 'اصفهان', 'شیراز',
  'تبریز', 'یزد', 'کرمان', 'رشت', 'اهواز',
];

export const ACCENTS = ['#F2A93B', '#1C7C74', '#D6456C', '#3D6EDB'];

// مرکز تقریبی هر شهر، برای نمایش پیش‌فرض روی نقشه
export const CITY_COORDS = {
  'نیشابور': { lat: 36.2133, lng: 58.7958 },
  'مشهد': { lat: 36.2605, lng: 59.6168 },
  'تهران': { lat: 35.7219, lng: 51.4215 },
  'اصفهان': { lat: 32.6546, lng: 51.6680 },
  'شیراز': { lat: 29.5918, lng: 52.5837 },
  'تبریز': { lat: 38.0800, lng: 46.2919 },
  'یزد': { lat: 31.8974, lng: 54.3569 },
  'کرمان': { lat: 30.2839, lng: 57.0834 },
  'رشت': { lat: 37.2809, lng: 49.5832 },
  'اهواز': { lat: 31.3183, lng: 48.6706 },
};

export function catMeta(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
}

// فاصله بین دو مختصات به کیلومتر (فرمول Haversine)
export function distanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function randomRotate() {
  return (Math.random() * 6 - 3).toFixed(1);
}

export function randomAccent() {
  return ACCENTS[Math.floor(Math.random() * ACCENTS.length)];
}
