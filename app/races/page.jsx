import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RacesClient from '@/components/RacesClient';
import { getRaces } from '@/lib/data';

export const metadata = { title: '대회 기록 · IronRoh' };

export default function RacesPage() {
  const races = getRaces();
  return (
    <main>
      <Header active="/races" />
      <div className="page-head">
        <div>
          <div className="eyebrow">RACES</div>
          <h1 className="title">대회 기록</h1>
        </div>
        <div style={{ fontFamily: 'var(--disp)', fontSize: 15, color: 'var(--mut)' }}>{races.length} races</div>
      </div>
      {races.length ? <RacesClient races={races} /> : <p className="notice">아직 표시할 대회가 없어요.</p>}
      <Footer />
    </main>
  );
}
