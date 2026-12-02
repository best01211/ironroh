import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function NotFound() {
  return (
    <main>
      <Header />
      <div className="page-head">
        <div>
          <div className="eyebrow">404</div>
          <h1 className="title">찾을 수 없는 페이지예요.</h1>
        </div>
      </div>
      <p className="notice"><Link href="/">홈으로 돌아가기</Link></p>
      <Footer />
    </main>
  );
}
