# IronRoh

러닝·철인 도전 기록 아카이브. Next.js(App Router)로 만들고, 데이터는 Notion에서 읽어옵니다.

## 데이터 구조 (Notion)

- 대회 DB: 대회명, 대회 날짜, 종목, 기록, PB, 완주, 신청 상태, 홈페이지
- PB 기록증 모음 DB: 이름, 사진 종류, 시즌, best Photo, 대회(연결), 촬영 날짜

공개 범위
- 대회는 `신청 상태 = 대회 완료`만 표시합니다.
- 사진은 `사진 종류`가 포토인 것만 표시합니다. 준비샷·단체 포토·배번표·기록증·코스도·명단은 표시하지 않습니다.
- 대회 페이지의 커버 이미지는 사용하지 않습니다.
- 가민 데이터 링크는 사용하지 않습니다.

## 설정

1. https://www.notion.so/profile/integrations 에서 내부 통합(Internal integration)을 만들고 토큰을 복사합니다.
2. Notion의 IronRoh 페이지 우측 상단 `...` > `연결` 에서 만든 통합을 추가합니다. (하위 DB까지 접근 허용됩니다.)
3. Vercel 프로젝트의 Environment Variables에 `NOTION_TOKEN`을 추가하고 재배포합니다.

선택 환경변수
- `NOTION_RACES_DS`: 대회 데이터 소스 ID (기본값 내장)
- `NOTION_PHOTOS_DS`: 사진 데이터 소스 ID (기본값 내장)

## 개발

```
npm install
npm run dev
```

로컬 실행 시 `.env.local`에 `NOTION_TOKEN=...`을 넣습니다.

## 참고

- Notion 파일 URL은 약 1시간 뒤 만료되므로 15분 단위로 다시 불러옵니다(ISR).
- 훈련 로그와 관리자 입력 화면은 다음 단계에서 Supabase로 추가할 예정입니다.
