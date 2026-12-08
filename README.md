# 우리들의 밸런스 게임 — GitHub + Vercel 배포 프로젝트

이 버전은 투표 결과를 저장하지 않는 간편형 웹앱입니다.
- 참여자는 링크 또는 QR코드로 접속
- 6개 질문에서 A/B 사진 카드 중 하나를 선택
- 마지막에 감사 화면 표시
- 이름, 이메일, 투표 결과를 서버에 전송하거나 저장하지 않음
- 새로고침하면 처음부터 다시 시작

## 배포 순서

### 1. GitHub
1. https://github.com 에 로그인합니다.
2. New repository를 선택합니다.
3. 저장소 이름을 `staff-balance-game` 등으로 정하고 Create repository를 누릅니다.
4. ZIP 압축을 풀고, 안에 들어 있는 `balance-game-vercel` 폴더의 파일과 폴더를 저장소 최상위에 업로드합니다.
   - `app`, `lib`, `package.json`, `tsconfig.json`, `next.config.ts` 등이 저장소 최상위에 보여야 합니다.
   - ZIP 파일 자체를 통째로 올리는 것이 아니라 압축을 풀어 내부 파일을 올립니다.

### 2. Vercel
1. https://vercel.com 에 로그인합니다.
2. Add New → Project를 선택합니다.
3. 방금 만든 GitHub 저장소를 Import합니다.
4. Framework Preset이 Next.js인지 확인합니다.
5. 환경변수는 입력하지 않아도 됩니다.
6. Deploy를 누릅니다.

배포가 끝나면 Vercel이 공유 가능한 웹주소를 제공합니다.

## 행사에서 공유하기
- 참여자 주소: Vercel이 제공한 기본 주소
- 해당 주소를 QR코드로 만들어 교직원에게 배포하면 됩니다.

## 사진 변경
`lib/questions.ts`에서 각 질문의 `aImage`, `bImage` URL을 원하는 사진 주소로 바꿀 수 있습니다.
현재 사진은 디자인 시안용 Unsplash 이미지입니다. 행사 사용 전 이미지 이용 조건을 확인해 주세요.

## 유의 사항
이 웹앱은 투표 결과를 저장하거나 집계하지 않습니다. 각 선택은 현재 접속 화면에서 다음 질문으로 넘어가는 용도로만 사용되며, 새로고침하면 선택이 초기화됩니다.
