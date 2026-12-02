import Link from 'next/link';
import { opt } from '@/lib/format';

// 격자(홈·대회 페이지)는 모두 같은 4:5 로 잘라 줄을 맞추고,
// 갤러리(masonry)는 사진 원래 비율 그대로 보여 준다.
// onOpen 을 주면 누를 때 사진을 크게 보고, 없으면 대회 페이지로 이동한다.
export default function PhotoCard({ photo, i, masonry = false, onOpen = null }) {
  const cls = `card fx${i % 3}${masonry ? ' item' : ''}`;
  const style = { animationDelay: `${(i % 9) * 0.08}s` };
  const label = photo.raceName || photo.name;
  const body = (
    <>
      <div className={`ph ${masonry ? 'nat' : 'r45'}`}>
        <img src={opt(photo.src, 1080)} alt={label} loading="lazy" width={photo.w || undefined} height={photo.h || undefined} />
        <span className="ph-no">{String(i + 1).padStart(2, '0')}</span>
      </div>
      <div className="cap">
        <span>{label}</span>
        <span>{photo.year}</span>
      </div>
    </>
  );
  if (onOpen) {
    return (
      <button type="button" className={`${cls} card-btn`} style={style} onClick={onOpen} aria-label={`${label} 사진 크게 보기`}>
        {body}
      </button>
    );
  }
  if (photo.raceId) {
    return (
      <Link href={`/races/${photo.raceId}`} className={cls} style={style}>
        {body}
      </Link>
    );
  }
  return (
    <div className={cls} style={style}>
      {body}
    </div>
  );
}
