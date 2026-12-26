This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Enable Maps JavaScript API and Places API (New) for the vehicle booking page. Set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` in `.env.local` before starting the development server. Set the same variable in your deployment environment before building. This key is visible in the browser, so restrict it to the allowed websites and required Google Maps APIs.

## 직원용 링크로 접속하기

홈, 예약 확인, 차량 화면과 두 분석 API는 직원용 링크로 인증한 브라우저에서만 사용합니다.
계정이나 비밀번호를 입력할 필요는 없습니다. 링크가 유출되면 다른 사람도 같은 권한을 얻습니다.
직원별로 다른 링크를 생성해 개인 채널로 전달하고 공용 기기에서는 사용하지 마세요.

### 환경별 준비

1. 프로젝트 루트에서 아래 명령 중 하나를 실행합니다. Preview와 운영은 서로 다른 링크를 사용하세요.

   ```sh
   node scripts/create-staff-link.mjs http://localhost:3000
   node scripts/create-staff-link.mjs https://your-preview-domain.example
   ```

2. 명령은 Git에서 제외되는 `.env.staff-*` 파일에 30일 유효 링크와 서버용 해시 및 만료 시각을 기록합니다.
   이 파일을 공유하거나 커밋하지 마세요. 서버는 이 파일을 자동으로 읽지 않습니다.
3. 로컬은 파일의 `STAFF_LINKS=...` 한 줄을 `.env.local`에 설정하고 개발 서버를 다시 시작합니다.
   Vercel에서는 대상 환경의 서버 전용 `STAFF_LINKS`에 등호 오른쪽 JSON만 넣고 해당 환경을 다시 빌드합니다.
   여러 명일 때는 각 해시와 만료 시각을 하나의 JSON 객체에 합칩니다. 기존 항목을 덮어쓰면 해당 링크는 취소됩니다.
   Gemini 분석에는 별도 서버 전용 `GEMINI_API_KEY`가 필요합니다.
4. 직원에게는 파일의 링크만 전달합니다. 첫 방문 때 브라우저가 주소의 조각 식별자를 제거하고
   같은 출처의 `/api/access`에 인증값을 제출합니다. 서버가 확인한 후 HTTP 전용 쿠키를 설정합니다.
   같은 브라우저와 도메인에서 만료 전까지 기존 주소를 쓸 수 있습니다. 기기 변경이나 쿠키 삭제 시 링크를 다시 열어야 합니다.
5. 링크 회수 시 서버 설정의 해당 해시를 삭제하고 새 배포를 적용합니다. 이전 배포 주소는 이전 설정을
   유지할 수 있으므로 Vercel에서 이전 배포의 접근 권한도 확인합니다. 링크 원본 파일은 필요가 끝나면 안전하게 삭제합니다.

설정이 비어 있거나 유효하지 않으면 접근이 차단됩니다. **운영 전환 전에 운영용 링크 설정과 배포 도메인을 확인하세요.**
운영 및 Preview에서는 HTTPS를 사용합니다. 링크는 만료 전 재사용 가능하며 접속자의 신원을 확인하는 개인 계정은 아닙니다.

### 요청 제한

- `POST /api/check`, `POST /api/car`는 동일 출처의 인증된 JSON 요청만 허용합니다.
- 본문은 최대 32 KiB이며 `message`는 앞뒤 공백 제거 후 1~8,000자입니다. `/api/check`는 `message`만 받습니다. `/api/car`는 `message`와 `mode`(픽업 또는 샌딩)를 받으며 픽업은 도착지, 샌딩은 출발지를 숙소 검색에 사용합니다.
- 서버 인스턴스별로 링크당 최근 60초 동안 20건까지 처리합니다. 429 응답에는 `Retry-After`가 포함됩니다.
  여러 서버리스 인스턴스나 재시작을 가로지르는 총량은 보장하지 않습니다. 전체 호출량을 제한하려면
  Vercel WAF 또는 공유 저장소가 필요합니다.
- 미인증은 401, 다른 출처는 403, 잘못된 본문은 400, 너무 큰 본문은 413, 지원하지 않는 형식은 415를 반환합니다.

## Development

Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
