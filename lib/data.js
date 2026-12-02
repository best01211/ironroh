import { yearOf } from '@/lib/format';
import data from '@/lib/data.generated.json';

// 사이트에는 상태가 '대회 완료' 인 대회만 보인다.
const races = data.races.filter((r) => r.status === '대회 완료');

export const hero = data.hero;

export function getRaces() {
  return races;
}

export function getRace(id) {
  return races.find((r) => r.id === id) || null;
}

const photo = (r, src, i, w = null, h = null) => ({ id: `${r.id}/${i}`, src, w, h, date: r.date, year: yearOf(r.date), raceId: r.id, raceName: r.name });

// 대회별 갤러리 사진. raceId 를 주면 그 대회 사진만.
export function getGallery(raceId = null) {
  return races
    .filter((r) => !raceId || r.id === raceId)
    .flatMap((r) => r.gallery.map((g, i) => photo(r, g.src, i, g.w, g.h)));
}

// 메인 사진이 있는 최근 대회들의 메인 사진.
export function getMainPhotos(limit = null) {
  const list = races.filter((r) => r.main).map((r) => photo(r, r.main, 'main'));
  return limit ? list.slice(0, limit) : list;
}
