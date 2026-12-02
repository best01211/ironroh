'use client';

import { useState } from 'react';
import PhotoCard from '@/components/PhotoCard';
import Lightbox from '@/components/Lightbox';

// 대회 페이지의 사진 목록. 누르면 크게 보고 넘겨 볼 수 있다.
export default function RacePhotos({ photos }) {
  const [open, setOpen] = useState(null);
  return (
    <>
      <div className="g3">
        {photos.map((p, i) => (
          <PhotoCard key={p.id} photo={p} i={i} onOpen={() => setOpen(i)} />
        ))}
      </div>
      {open != null && <Lightbox photos={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} raceLink={false} />}
    </>
  );
}
