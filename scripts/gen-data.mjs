// data/races.xlsx 와 public/races/ 폴더를 읽어 lib/data.generated.json 을 만든다.
// npm run dev / npm run build 때 자동으로 실행된다.
import fs from 'node:fs';
import path from 'node:path';
import ExcelJS from 'exceljs';

// 사진 크기(가로·세로)를 미리 알아 두면 갤러리가 사진을 불러오기 전에 자리를 잡아 둘 수 있다.
// sharp 는 Next.js 와 함께 설치된다. 없으면 크기 없이 진행한다.
let sharp = null;
try { sharp = (await import('sharp')).default; } catch { console.warn('  ! sharp 가 없어 사진 크기를 기록하지 않습니다.'); }
async function size(file) {
  if (!sharp) return {};
  try {
    const m = await sharp(file).metadata();
    const rot = m.orientation >= 5; // 세로로 찍어 회전 정보만 있는 사진
    return { w: rot ? m.height : m.width, h: rot ? m.width : m.height };
  } catch { return {}; }
}

const cwd = process.cwd();
const XLSX = path.join(cwd, 'data', 'races.xlsx');
const PUB = path.join(cwd, 'public');
const RACES_DIR = path.join(PUB, 'races');
const OUT = path.join(cwd, 'lib', 'data.generated.json');
const IMG = /\.(jpe?g|png|webp|avif|gif|svg)$/i;

const warn = (m) => console.warn(`  ! ${m}`);
const url = (...parts) => '/' + parts.map(encodeURIComponent).join('/');

function cellText(v) {
  if (v == null) return '';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map((t) => t.text).join('');
    if (v.text != null) return String(v.text); // 하이퍼링크
    if (v.hyperlink) return String(v.hyperlink);
    if (v.result != null) return cellText(v.result); // 수식
  }
  return String(v).trim();
}

// 엑셀이 시간 칸으로 바꿔 버린 기록(예: 1:59:21)을 다시 hh:mm:ss 로 돌린다.
function recordText(v) {
  if (v instanceof Date) {
    const s = Math.round((v.getTime() - Date.UTC(1899, 11, 30)) / 1000) % 86400;
    const p = (n) => String(n).padStart(2, '0');
    return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
  }
  return cellText(v);
}

function dateText(v) {
  const t = cellText(v).replace(/[./]/g, '-');
  const m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : '';
}

async function readRaces() {
  if (!fs.existsSync(XLSX)) {
    warn('data/races.xlsx 가 없습니다.');
    return [];
  }
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet('대회') || wb.worksheets[0];
  const head = {};
  ws.getRow(1).eachCell((c, i) => (head[cellText(c.value)] = i));
  for (const k of ['ID', '대회명']) if (!head[k]) throw new Error(`races.xlsx 첫 줄에 '${k}' 칸이 없습니다.`);
  const get = (row, k) => (head[k] ? row.getCell(head[k]).value : null);

  const races = [];
  const seen = new Set();
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const id = cellText(get(row, 'ID'));
    const name = cellText(get(row, '대회명'));
    if (!id && !name) return;
    if (!id) return warn(`${n}번째 줄(${name}): ID 가 비어 있어 건너뜁니다.`);
    if (!/^[\w-]+$/.test(id)) return warn(`${n}번째 줄: ID '${id}' 에는 영문·숫자·-·_ 만 쓸 수 있습니다.`);
    if (seen.has(id)) return warn(`${n}번째 줄: ID '${id}' 가 중복되어 건너뜁니다.`);
    seen.add(id);
    races.push({
      id,
      name,
      date: dateText(get(row, '대회 날짜')),
      kind: cellText(get(row, '종목')),
      record: recordText(get(row, '기록')),
      pb: /^(o|y|yes|pb|true|1)$/i.test(cellText(get(row, 'PB'))),
      result: cellText(get(row, '완주')),
      status: cellText(get(row, '상태')) || '대회 완료',
      url: cellText(get(row, '홈페이지')) || null,
      review: cellText(get(row, '후기')).split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
    });
  });
  return races;
}

const images = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => IMG.test(f)).sort((a, b) => a.localeCompare(b, 'ko', { numeric: true })) : []);
const pick = (files, base) => files.find((f) => f.toLowerCase().startsWith(base + '.'));

// public/races/<ID> 또는 <ID 뒤에 띄어쓰기와 아무 이름> 폴더를 찾는다.
async function scanFolders(races) {
  const dirs = fs.existsSync(RACES_DIR) ? fs.readdirSync(RACES_DIR, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
  const ids = new Set(races.map((r) => r.id));
  for (const d of dirs) {
    const id = d.split(' ')[0];
    if (!ids.has(id)) warn(`public/races/${d}: 엑셀에 ID '${id}' 가 없어 사용하지 않습니다.`);
  }
  for (const r of races) {
    const matches = dirs.filter((d) => d === r.id || d.startsWith(r.id + ' '));
    if (matches.length > 1) warn(`ID '${r.id}' 폴더가 여러 개입니다: ${matches.join(', ')} (첫 번째만 사용)`);
    const dir = matches[0];
    r.logo = r.main = null;
    r.gallery = [];
    if (!dir) continue;
    const top = images(path.join(RACES_DIR, dir));
    const logo = pick(top, 'logo');
    const main = pick(top, 'main');
    if (logo) r.logo = url('races', dir, logo);
    if (main) r.main = url('races', dir, main);
    r.gallery = [];
    for (const f of images(path.join(RACES_DIR, dir, 'gallery'))) {
      r.gallery.push({ src: url('races', dir, 'gallery', f), ...(await size(path.join(RACES_DIR, dir, 'gallery', f))) });
    }
    const extra = top.filter((f) => f !== logo && f !== main);
    if (extra.length) warn(`public/races/${dir}: logo·main 이 아닌 사진은 gallery 폴더에 넣어 주세요 (${extra.join(', ')})`);
  }
}

const races = await readRaces();
await scanFolders(races);
races.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

const heroFile = images(PUB).find((f) => /^hero\./i.test(f));
const data = { hero: heroFile ? url(heroFile) : null, races };
fs.writeFileSync(OUT, JSON.stringify(data, null, 1));

const shown = races.filter((r) => r.status === '대회 완료');
const photos = shown.reduce((n, r) => n + r.gallery.length, 0);
console.log(`races: ${races.length} (공개 ${shown.length}), logo ${shown.filter((r) => r.logo).length}, main ${shown.filter((r) => r.main).length}, gallery ${photos}, hero: ${data.hero || 'none'}`);
