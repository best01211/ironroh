import Header from '@/components/Header';
import Footer from '@/components/Footer';
import GalleryClient from '@/components/GalleryClient';
import { getGallery } from '@/lib/data';

export const metadata = { title: '갤러리 · IronRoh' };

export default function GalleryPage() {
  const photos = getGallery();
  return (
    <main>
      <Header active="/gallery" />
      <div className="page-head">
        <div>
          <div className="eyebrow">GALLERY</div>
          <h1 className="title">갤러리</h1>
        </div>
      </div>
      {photos.length ? (
        <GalleryClient photos={photos} />
      ) : (
        <p className="notice">아직 표시할 사진이 없어요.</p>
      )}
      <Footer />
    </main>
  );
}
