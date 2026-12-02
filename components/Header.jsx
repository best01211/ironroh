import Link from 'next/link';

const items = [
  ['/gallery', '갤러리'],
  ['/races', '대회 기록'],
  ['/training', '훈련 로그'],
  ['/#tri', '철인 준비'],
];

export default function Header({ active }) {
  return (
    <header className="hd">
      <Link href="/" className="logo">IRONROH</Link>
      <nav className="nav">
        {items.map(([href, label]) => (
          <Link key={href} href={href} className={active === href ? 'on' : undefined}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
