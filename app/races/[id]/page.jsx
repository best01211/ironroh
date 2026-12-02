import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RacePhotos from '@/components/RacePhotos';
import { getRaces, getRace, getGallery } from '@/lib/data';
import { formatDate, opt } from '@/lib/format';

export const dynamicParams = false;

export function generateStaticParams() {
  return getRaces().map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const race = getRace(id);
  if (!race) return { title: 'IronRoh' };
  const title = `${race.name} · IronRoh`;
  const description = [race.kind, formatDate(race.date), race.record, race.result, race.pb ? 'PB' : ''].filter(Boolean).join(' · ');
  const image = race.main || race.gallery[0]?.src;
  return {
    title,
    description,
    openGraph: { type: 'article', siteName: 'IronRoh', locale: 'ko_KR', title, description, url: `/races/${race.id}`, ...(image ? { images: [image] } : {}) },
  };
}

export default async function RaceDetail({ params }) {
  const { id } = await params;
  const races = getRaces();
  const race = getRace(id);
  if (!race) notFound();
  const photos = getGallery(id);
  const review = race.review;

  const idx = races.findIndex((r) => r.id === id);
  const newer = idx > 0 ? races[idx - 1] : null;
  const older = idx >= 0 && idx < races.length - 1 ? races[idx + 1] : null;
  const heroSrc = race.main || photos[0]?.src || null;

  return (
    <main>
      <Header active="/races" />

      <div style={{ padding: '40px var(--px) 0' }}>
        <Link href="/races" style={{ fontSize: 14, color: 'var(--mut)' }}>← 대회 기록</Link>
      </div>

      <div style={{ padding: '32px var(--px) 48px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="eyebrow">{race.kind} · {formatDate(race.date)}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
          {race.logo && <img className="race-logo" src={opt(race.logo, 256)} alt={`${race.name} 로고`} />}
          <h1 className="title">{race.name}</h1>
        </div>
      </div>

      <div className="stats" style={{ gridTemplateColumns: 'repeat(4,minmax(0,1fr))', padding: '32px 0', marginBottom: 56 }}>
        <div className="stat"><span>기록</span><b style={{ fontSize: 36 }}>{race.record || '—'}</b></div>
        <div className="stat"><span>결과</span><b style={{ fontSize: 36 }}>{race.result || '—'}</b></div>
        <div className="stat"><span>PB</span><b style={{ fontSize: 36, color: race.pb ? 'var(--acc)' : undefined }}>{race.pb ? 'PB' : '—'}</b></div>
        <div className="stat">
          <span>대회 홈페이지</span>
          {race.url ? <a href={race.url} style={{ fontSize: 18, lineHeight: '36px' }}>바로가기 ↗</a> : <b style={{ fontSize: 36 }}>—</b>}
        </div>
      </div>

      {heroSrc && (
        <div className="sec" style={{ paddingBottom: 72 }}>
          <div className="ph" style={{ aspectRatio: '16 / 9' }}>
            <img className="kb" src={opt(heroSrc, 1920)} alt={race.name} />
          </div>
        </div>
      )}

      {review.length > 0 && (
        <div className="sec" style={{ paddingBottom: 72, display: 'flex', flexWrap: 'wrap', gap: '24px 64px' }}>
          <div style={{ flex: '0 0 160px', fontSize: 13, letterSpacing: '0.2em', color: 'var(--mut)', fontFamily: 'var(--disp)' }}>REVIEW</div>
          <div style={{ flex: '1 1 420px', maxWidth: 680, display: 'flex', flexDirection: 'column', gap: 20, fontSize: 17, lineHeight: 1.85, color: 'var(--text2)' }}>
            {review.map((p, i) => (
              <p key={i} style={{ margin: 0 }}>{p}</p>
            ))}
          </div>
        </div>
      )}

      {photos.length > 0 && (
        <div className="sec" style={{ paddingBottom: 72 }}>
          <h2 style={{ margin: '0 0 28px', fontSize: 24, fontWeight: 500 }}>이 대회의 사진</h2>
          <RacePhotos photos={photos} />
        </div>
      )}

      <div className="sec" style={{ paddingBottom: 96 }}>
        <div style={{ padding: '28px 0', borderTop: '3px solid var(--ink)', display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', fontSize: 16 }}>
          {older ? <Link href={`/races/${older.id}`}>← 이전 대회</Link> : <span />}
          <Link href="/races" style={{ color: 'var(--mut)' }}>목록으로</Link>
          {newer ? <Link href={`/races/${newer.id}`}>다음 대회 →</Link> : <span />}
        </div>
      </div>

      <Footer />
    </main>
  );
}
