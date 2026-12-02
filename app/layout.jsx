import './globals.css';
import { hero, getMainPhotos } from '@/lib/data';

const SITE = 'https://ironroh.vercel.app';
const DESC = '달리고, 기록하고, 철인을 향해 갑니다. 러닝과 철인 도전의 기록 아카이브';
// 링크를 공유했을 때 보이는 대표 사진: hero.jpg, 없으면 가장 최근 대회의 메인 사진
const shareImage = hero || getMainPhotos(1)[0]?.src;

export const metadata = {
  metadataBase: new URL(SITE),
  title: 'IronRoh',
  description: DESC,
  openGraph: {
    type: 'website',
    siteName: 'IronRoh',
    locale: 'ko_KR',
    title: 'IronRoh',
    description: DESC,
    url: '/',
    ...(shareImage ? { images: [shareImage] } : {}),
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Noto+Sans+KR:wght@400;500;700&family=Space+Grotesk:wght@400;500;700&display=swap"
        />
      </head>
      <body>
        <div className="wrap">{children}</div>
      </body>
    </html>
  );
}
