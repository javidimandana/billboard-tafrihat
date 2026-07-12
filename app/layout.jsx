import './globals.css';
import { AuthProvider } from '@/lib/auth-context';

export const metadata = {
  title: 'بیلبورد تفریحات',
  description: 'تور، ایونت، سرگرمی و مکان‌های تفریحی هر شهر رو با بقیه به اشتراک بذار.',
  manifest: '/manifest.json',
};

export const viewport = {
  themeColor: '#161A2B',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="icon" href="/icons/icon-192.png" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body className="font-sans">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
