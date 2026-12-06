import type { Metadata } from 'next';
import { Amiri, Cairo } from 'next/font/google';
import './globals.css';

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-amiri',
  display: 'swap',
});

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '600', '700'],
  variable: '--font-cairo',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'معبد الحكمة — أسرار المصريات',
  description:
    'لعبة عقل ثلاثية الأبعاد تفاعلية للتدريب وتعريف التراث المصري القديم وعلم المصريات في 100 درس عبر طبقات الزمن داخل معبد فرعوني حي بإضاءة ديناميكية وشخصيات رباعية الأبعاد ناطقة.',
  openGraph: {
    title: 'معبد الحكمة — أسرار المصريات',
    description:
      'رحلة ثلاثية الأبعاد عبر 100 درس في علم المصريات والتراث الفرعوني بإضاءة ديناميكية وشخصيات رباعية الأبعاد ناطقة.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'معبد الحكمة — أسرار المصريات',
    description:
      'رحلة ثلاثية الأبعاد عبر 100 درس في علم المصريات والتراث الفرعوني بإضاءة ديناميكية وشخصيات رباعية الأبعاد ناطقة.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className={`${amiri.variable} ${cairo.variable}`}>
      <body
        suppressHydrationWarning
        className="font-sans bg-[#0b0806] text-[#f3e6cf] antialiased overflow-hidden select-none"
      >
        {children}
      </body>
    </html>
  );
}
