import { yearOf } from '@/lib/format';
import local from '@/lib/photos.generated.json';

const TOKEN = process.env.NOTION_TOKEN;
const RACES_DS = process.env.NOTION_RACES_DS || '28a4c9de-c916-8149-bcdf-000b315fdf94';
const PHOTOS_DS = process.env.NOTION_PHOTOS_DS || '28a4c9de-c916-8074-8bee-000b9695f962';

// Notion 파일 URL은 약 1시간 뒤 만료되므로, 캐시 주기를 짧게 유지한다.
const REVALIDATE = 900;

// 사이트에 공개하는 사진 종류. 포토만 공개하고, 준비샷·단체 포토·배번표·기록증 등은 공개하지 않는다.
export const PUBLIC_TYPES = ['포토'];

export const hasToken = Boolean(TOKEN);

async function api(path, body) {
  const res = await fetch('https://api.notion.com/v1' + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Notion-Version': '2025-09-03',
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
    next: { revalidate: REVALIDATE },
  });
  if (!res.ok) {
    throw new Error(`Notion API ${res.status} ${path}`);
  }
  return res.json();
}

async function queryAll(dataSourceId, filter) {
  const out = [];
  let cursor;
  do {
    const r = await api(`/data_sources/${dataSourceId}/query`, {
      page_size: 100,
      ...(filter ? { filter } : {}),
      ...(cursor ? { start_cursor: cursor } : {}),
    });
    out.push(...r.results);
    cursor = r.has_more ? r.next_cursor : undefined;
  } while (cursor);
  return out;
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

const txt = (arr) => (arr || []).map((t) => t.plain_text).join('');

function fileUrl(f) {
  if (!f) return null;
  if (f.type === 'file') return f.file?.url ?? null;
  if (f.type === 'external') return f.external?.url ?? null;
  return null;
}

function mapRace(p) {
  const pr = p.properties || {};
  return {
    id: p.id,
    name: txt(pr['대회명']?.title),
    date: pr['대회 날짜']?.date?.start ?? null,
    kind: pr['종목']?.select?.name ?? '',
    record: txt(pr['기록']?.rich_text),
    pb: pr['PB']?.select?.name === 'O',
    result: pr['완주']?.select?.name ?? '',
    status: pr['신청 상태']?.status?.name ?? '',
    url: pr['홈페이지']?.url ?? null,
    cover: fileUrl(p.cover),
  };
}

export async function getRaces() {
  if (!hasToken) return [];
  try {
    const pages = await queryAll(RACES_DS, {
      property: '신청 상태',
      status: { equals: '대회 완료' },
    });
    return pages
      .map(mapRace)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  } catch (e) {
    console.error(e);
    return [];
  }
}

export async function getRace(id) {
  if (!hasToken) return null;
  try {
    const page = await api(`/pages/${id}`);
    return mapRace(page);
  } catch (e) {
    console.error(e);
    return null;
  }
}

export async function getReview(id) {
  if (!hasToken) return [];
  try {
    const r = await api(`/blocks/${id}/children?page_size=100`);
    return r.results
      .filter((b) => b.type === 'paragraph')
      .map((b) => txt(b.paragraph?.rich_text))
      .filter(Boolean);
  } catch (e) {
    console.error(e);
    return [];
  }
}

async function firstImage(page) {
  const cover = fileUrl(page.cover);
  if (cover) return cover;
  try {
    const r = await api(`/blocks/${page.id}/children?page_size=50`);
    const img = r.results.find((b) => b.type === 'image');
    return img ? fileUrl(img.image) : null;
  } catch (e) {
    console.error(e);
    return null;
  }
}

export async function getPhotos({ bestOnly = false, raceId = null, limit = null } = {}) {
  if (local.items.length) return getLocalPhotos({ bestOnly, raceId, limit });
  return getNotionPhotos({ bestOnly, raceId, limit });
}

export const localHero = local.hero;

// public/photos/<날짜>/ 폴더의 사진. 폴더 날짜가 대회 날짜와 같으면 그 대회에 연결한다.
// 파일명이 best 로 시작하면 베스트 포토.
async function getLocalPhotos({ bestOnly, raceId, limit }) {
  const races = await getRaces();
  const byDate = new Map();
  for (const r of races) if (r.date && !byDate.has(r.date.slice(0, 10))) byDate.set(r.date.slice(0, 10), r);

  let items = local.items.map((it) => {
    const race = byDate.get(it.date);
    return {
      id: it.id,
      name: '',
      type: '포토',
      date: it.date,
      year: yearOf(it.date),
      raceId: race?.id ?? null,
      raceName: race?.name ?? '',
      src: it.src,
      best: it.best,
    };
  });
  if (bestOnly) items = items.filter((it) => it.best);
  if (raceId) items = items.filter((it) => it.raceId === raceId);
  items.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  return limit ? items.slice(0, limit) : items;
}

async function getNotionPhotos({ bestOnly = false, raceId = null, limit = null } = {}) {
  if (!hasToken) return [];
  try {
    const and = [
      { or: PUBLIC_TYPES.map((t) => ({ property: '사진 종류', select: { equals: t } })) },
    ];
    if (bestOnly) and.push({ property: 'best Photo', select: { equals: 'yes' } });
    if (raceId) and.push({ property: '대회', relation: { contains: raceId } });

    const [pages, races] = await Promise.all([
      queryAll(PHOTOS_DS, { and }),
      getRaces(),
    ]);
    const raceNames = new Map(races.map((r) => [r.id, r.name]));

    let items = pages.map((p) => {
      const pr = p.properties || {};
      const date = pr['촬영 날짜']?.date?.start ?? null;
      const rid = pr['대회']?.relation?.[0]?.id ?? null;
      return {
        page: p,
        id: p.id,
        name: txt(pr['이름']?.title),
        type: pr['사진 종류']?.select?.name ?? '',
        date,
        year: yearOf(date, pr['시즌']?.select?.name),
        raceId: rid,
        raceName: rid ? raceNames.get(rid) || '' : '',
      };
    });
    items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    if (limit) items = items.slice(0, limit);

    const srcs = await mapLimit(items, 4, (it) => firstImage(it.page));
    return items
      .map((it, i) => ({ id: it.id, name: it.name, type: it.type, date: it.date, year: it.year, raceId: it.raceId, raceName: it.raceName, src: srcs[i] ? `/img/${it.id}` : null }))
      .filter((it) => it.src);
  } catch (e) {
    console.error(e);
    return [];
  }
}
