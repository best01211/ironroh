export function formatDate(d) {
  if (!d) return '';
  return d.slice(0, 10).replace(/-/g, '.');
}

export function yearOf(d, fallback) {
  if (d) return d.slice(0, 4);
  return fallback || '';
}

// Git 에 올린 원본 사진은 크기가 크므로 Next 이미지 최적화 경로로 줄여서 보낸다.
export function opt(src, w = 1080) {
  if (!src || src.endsWith('.svg') || src.endsWith('.gif')) return src;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=80`;
}
