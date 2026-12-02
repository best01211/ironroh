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

const DIST = { '마라톤': 42.195, '하프 마라톤': 21.0975, '10k': 10, '5k': 5 };

function seconds(t) {
  const m = (t || '').match(/^(\d{1,2}):(\d{2}):(\d{2})$/);
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : null;
}

// km 당 페이스 (예: 5'25"/km). 거리가 정해진 종목만.
export function pace(race) {
  const s = seconds(race.record);
  const km = DIST[race.kind];
  if (!s || !km) return null;
  const p = Math.round(s / km);
  return `${Math.floor(p / 60)}'${String(p % 60).padStart(2, '0')}"/km`;
}

// 홈에 보여 줄 종목별 최고 기록: 완주한 대회 중 가장 빠른 기록. (5k 는 표시하지 않음)
const BEST_KINDS = ['마라톤', '하프 마라톤', '10k'];

export function getBests() {
  return BEST_KINDS
    .map((kind) => {
      const best = races
        .filter((r) => r.kind === kind && r.result === 'Finish' && seconds(r.record))
        .sort((a, b) => seconds(a.record) - seconds(b.record))[0];
      return best ? { kind, race: best, pace: pace(best) } : null;
    })
    .filter(Boolean);
}

// 메인 사진이 있는 최근 대회들의 메인 사진.
export function getMainPhotos(limit = null) {
  const list = races.filter((r) => r.main).map((r) => photo(r, r.main, 'main'));
  return limit ? list.slice(0, limit) : list;
}
