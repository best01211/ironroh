'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { opt, formatDate } from '@/lib/format';

// 사진을 화면 가득 보여 주고, 좌우 버튼·키보드 화살표·스와이프로 넘긴다. Esc 나 바깥을 누르면 닫힌다.
export default function Lightbox({ photos, index, onIndex, onClose, raceLink = true }) {
  const touch = useRef(null);
  const [loaded, setLoaded] = useState({});
  const p = photos[index];
  const n = photos.length;
  const go = (d) => onIndex((index + d + n) % n);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  });

  // 지금 사진과 다음·이전 사진의 큰 사진을 미리 불러 둔다.
  // 큰 사진이 준비될 때까지는 목록에서 이미 받아 둔 작은 사진을 보여 준다.
  useEffect(() => {
    for (const d of [0, 1, -1]) {
      const q = photos[(index + d + n) % n];
      if (!q || loaded[q.src]) continue;
      const img = new Image();
      img.onload = () => setLoaded((m) => ({ ...m, [q.src]: true }));
      img.src = opt(q.src, 1920);
    }
  }, [index, photos, n, loaded]);

  if (!p) return null;

  return (
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={`${p.raceName} 사진 ${index + 1} / ${n}`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="lb-top">
        <span>{index + 1} / {n}</span>
        <button className="lb-x" onClick={onClose} aria-label="닫기">✕</button>
      </div>
      <img key={p.src} className="lb-img" src={opt(p.src, loaded[p.src] ? 1920 : 1080)} alt={p.raceName} width={p.w || undefined} height={p.h || undefined} />
      {n > 1 && (
        <>
          <button className="lb-nav lb-prev" onClick={() => go(-1)} aria-label="이전 사진">‹</button>
          <button className="lb-nav lb-next" onClick={() => go(1)} aria-label="다음 사진">›</button>
        </>
      )}
      <div className="lb-cap">
        <span>{p.raceName}{p.date ? ` · ${formatDate(p.date)}` : ''}</span>
        {raceLink && p.raceId && <Link href={`/races/${p.raceId}`}>대회 보기 →</Link>}
      </div>
    </div>
  );
}
