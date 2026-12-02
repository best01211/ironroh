import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PhotoCard from '@/components/PhotoCard';
import RaceRow from '@/components/RaceRow';
import { getPhotos, getRaces, hasToken, localHero } from '@/lib/notion';
import { opt } from '@/lib/format';

export const revalidate = 900;

export default async function Home() {
  const [photos, races] = await Promise.all([getPhotos({ bestOnly: true, limit: 6 }), getRaces()]);
  const hero = localHero ? { src: localHero, name: 'IRONROH' } : photos[0];
  const fullCount = races.filter((r) => r.kind === '마라톤' && r.result === 'Finish').length;
  const pbCount = races.filter((r) => r.pb).length;

  return (
    <main>
      <Header />

      <section className="hero">
        <div className="hero-bg">
          {hero ? <img className="kb" src={opt(hero.src, 1920)} alt={hero.raceName || hero.name} /> : <div className="ph-in kb" />}
        </div>
        <div className="hero-shade" />
        <div className="hero-body">
          <div className="eyebrow">RUNNER · TRIATHLETE IN THE MAKING</div>
          <h1 className="hero-wm">IRONROH</h1>
          <p className="hero-p">달리고, 기록하고, 철인을 향해 갑니다.</p>
          <a href="https://www.instagram.com/ironroh/" className="btn">인스타그램 팔로우</a>
        </div>
      </section>

      <section className="stats">
        <div className="stat"><b>{races.length}</b><span>참가 대회</span></div>
        <div className="stat"><b>{fullCount}</b><span>풀코스 완주</span></div>
        <div className="stat"><b>{pbCount}</b><span>PB 경신</span></div>
      </section>

      {!hasToken && (
        <p className="notice">NOTION_TOKEN이 설정되지 않아 데이터를 불러오지 못했어요. README의 설정 방법을 확인해 주세요.</p>
      )}

      <section className="sec">
        <div className="sec-head">
          <h2>베스트 포토</h2>
          <Link href="/gallery" style={{ fontSize: 14 }}>전체 보기 →</Link>
        </div>
        <div className="g3">
          {photos.map((p, i) => (
            <PhotoCard key={p.id} photo={p} i={i} />
          ))}
        </div>
      </section>

      <section className="sec">
        <div className="sec-head">
          <h2>대회 기록</h2>
          <Link href="/races" style={{ fontSize: 14 }}>전체 보기 →</Link>
        </div>
        <div style={{ borderTop: '3px solid var(--ink)' }}>
          {races.slice(0, 4).map((r) => (
            <RaceRow key={r.id} race={r} />
          ))}
        </div>
      </section>

      <section id="tri" className="tri">
        <div style={{ flex: '1 1 360px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="eyebrow">TRIATHLON</div>
          <h2>철인 준비,<br />시작합니다</h2>
          <p>아직 목표 대회는 정하지 않았어요. 대회가 정해지면 이곳에 D-day가 시작되고, 준비 과정의 회고 글이 쌓입니다.</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <span className="tag">수영</span>
          <span className="tag">사이클</span>
          <span className="tag">러닝</span>
        </div>
      </section>

      <Footer />
    </main>
  );
}
