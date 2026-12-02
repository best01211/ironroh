'use client';

import { useState } from 'react';
import RaceRow from '@/components/RaceRow';

export default function RacesClient({ races }) {
  const kinds = [...new Set(races.map((r) => r.kind).filter(Boolean))];
  const [kind, setKind] = useState('전체');
  const list = races.filter((r) => kind === '전체' || r.kind === kind);

  return (
    <>
      <div className="sec" style={{ paddingBottom: 24 }}>
        <div className="chips">
          {['전체', ...kinds].map((k) => (
            <button key={k} className={`chip${k === kind ? ' on' : ''}`} onClick={() => setKind(k)}>
              {k}
            </button>
          ))}
        </div>
      </div>
      <div className="sec">
        <div className="thead">
          <span className="rd">날짜</span>
          <span className="rn">대회명</span>
          <span className="rk">종목</span>
          <span className="rt">기록</span>
          <span className="rr">결과</span>
          <span className="rp">PB</span>
        </div>
        {list.map((r) => (
          <RaceRow key={r.id} race={r} />
        ))}
      </div>
    </>
  );
}
