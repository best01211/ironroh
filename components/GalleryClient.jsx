'use client';

import { useState } from 'react';
import PhotoCard from '@/components/PhotoCard';
import Lightbox from '@/components/Lightbox';

export default function GalleryClient({ photos }) {
  const years = [...new Set(photos.map((p) => p.year).filter(Boolean))].sort().reverse();
  const [year, setYear] = useState('전체');
  const [open, setOpen] = useState(null);
  const list = photos.filter((p) => year === '전체' || p.year === year);

  return (
    <>
      <div className="sec" style={{ paddingBottom: 24 }}>
        <div className="chips">
          {['전체', ...years].map((y) => (
            <button key={y} className={`chip${y === year ? ' on' : ''}`} onClick={() => setYear(y)}>
              {y}
            </button>
          ))}
        </div>
      </div>
      <div className="sec" style={{ paddingBottom: 56 }}>
        <div className="mas">
          {list.map((p, i) => (
            <PhotoCard key={p.id} photo={p} i={i} masonry onOpen={() => setOpen(i)} />
          ))}
        </div>
      </div>
      {open != null && <Lightbox photos={list} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
