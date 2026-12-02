import Link from 'next/link';
import { formatDate, opt } from '@/lib/format';

export default function RaceRow({ race }) {
  return (
    <Link href={`/races/${race.id}`} className="row">
      <span className="rd">{formatDate(race.date)}</span>
      <span className="rn">
        {race.logo && <img className="rlogo" src={opt(race.logo, 96)} alt="" loading="lazy" />}
        {race.name}
      </span>
      <span className="rk">{race.kind}</span>
      <span className="rt">{race.record || '—'}</span>
      <span className="rr">{race.result}</span>
      <span className="rp">{race.pb ? 'PB' : ''}</span>
    </Link>
  );
}
