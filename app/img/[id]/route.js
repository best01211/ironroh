import { NextResponse } from 'next/server';

const TOKEN = process.env.NOTION_TOKEN;

async function notion(path) {
  const res = await fetch('https://api.notion.com/v1' + path, {
    headers: { Authorization: `Bearer ${TOKEN}`, 'Notion-Version': '2025-09-03' },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Notion ${res.status}`);
  return res.json();
}

const fileUrl = (f) => (!f ? null : f.type === 'file' ? f.file?.url : f.type === 'external' ? f.external?.url : null) ?? null;

// 사진 페이지 id로 요청하면, 그 시점의 새 Notion 파일 주소로 연결해 준다.
export async function GET(_req, { params }) {
  const { id } = await params;
  if (!TOKEN || !/^[0-9a-f-]{32,36}$/i.test(id)) return new NextResponse('Not found', { status: 404 });
  try {
    const page = await notion(`/pages/${id}`);
    let url = fileUrl(page.cover);
    if (!url) {
      const r = await notion(`/blocks/${id}/children?page_size=50`);
      const img = r.results.find((b) => b.type === 'image');
      url = img ? fileUrl(img.image) : null;
    }
    if (!url) return new NextResponse('Not found', { status: 404 });
    return NextResponse.redirect(url, {
      status: 307,
      // 원본 주소는 1시간 뒤 만료되므로, 연결 정보는 30분 이내로만 캐시한다.
      headers: { 'Cache-Control': 'public, max-age=300, s-maxage=1800' },
    });
  } catch (e) {
    console.error(e);
    return new NextResponse('Error', { status: 502 });
  }
}
