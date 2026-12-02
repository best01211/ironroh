import Link from 'next/link';
import { opt } from '@/lib/format';

const RATIOS = ['r45', 'r11', 'r34', 'r43', 'r45', 'r11'];

export default function PhotoCard({ photo, i, masonry = false }) {
  const cls = `card fx${i % 3}${masonry ? ' item' : ''}`;
  const style = { animationDelay: `${(i % 9) * 0.08}s` };
  const label = photo.raceName || photo.name;
  const body = (
    <>
      <div className={`ph ${RATIOS[i % 6]}`}>
        <img src={opt(photo.src, 1080)} alt={label} loading="lazy" />
        <span className="ph-no">{String(i + 1).padStart(2, '0')}</span>
      </div>
      <div className="cap">
        <span>{label}</span>
        <span>{photo.year}</span>
      </div>
    </>
  );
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
