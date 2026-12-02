import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = { title: '훈련 로그 · IronRoh' };

export default function TrainingPage() {
  return (
    <main>
      <Header active="/training" />
      <div className="page-head">
        <div>
          <div className="eyebrow">TRAINING LOG</div>
          <h1 className="title">훈련 로그</h1>
        </div>
      </div>
      <p className="notice">훈련 기록은 곧 시작합니다. 날짜, 종목, 거리, 시간, 한 줄 메모와 주간·월간 그래프가 이곳에 쌓일 예정이에요.</p>
      <Footer />
    </main>
  );
}
