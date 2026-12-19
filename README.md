# CAMP · 동아리 관리 웹

한동대학교 Google 계정으로 로그인해 소속 동아리를 선택하고, 회원·활동·출석·보고서를 관리하는 React 웹 앱입니다. 한 계정이 동아리마다 다른 역할을 가질 수 있습니다.

[서비스 열기](https://wsd-club-management-front.vercel.app/) · [백엔드 저장소](https://github.com/2026-WebService-CAMP/WSD-Club-Management) · [API 명세](https://wsd-club-management.onrender.com/swagger-ui.html)

## 화면과 사용 흐름

| 경로 | 화면 | 주요 동작 |
| --- | --- | --- |
| `/login` | 로그인 | 학교 Google 계정으로 인증 |
| `/clubs` | 동아리 선택 | 프로필별 이름과 내 역할을 확인하고 입장 |
| `/` | 대시보드 | 회원 수, 활동 수, 최근 활동 확인 |
| `/members` | 회원 | 이름·학부 검색, 회원 관리, 관리자 지정·해제 |
| `/activities` | 활동 | 제목 검색, 활동 조회·등록 |
| `/activities/:activityId` | 활동 상세 | 출석, 보고서, 첨부파일 확인 |

사이드바에서 **동아리 변경**을 누르면 선택 화면으로 돌아갑니다. 같은 탭을 새로고침하면 계정과 소속을 확인한 뒤 선택을 복원합니다. 로그아웃하면 선택을 초기화합니다.

### 역할별 메뉴

| 역할 | 접근 범위와 메뉴 |
| --- | --- |
| 전체 관리자 | 모든 동아리에 입장할 수 있습니다. 회원 목록에서 동아리 관리자를 지정하거나 해제합니다. |
| 동아리 관리자 | 해당 동아리에서 일반 회원과 활동을 관리하고 출석·보고서·첨부파일을 편집합니다. |
| 동아리 회원 | 회원 이름과 학부, 활동, 출석 현황과 보고서를 열람하고 첨부파일을 다운로드합니다. |

예를 들어 CAMP의 관리자이면서 포커스의 회원이라면 CAMP에서만 회원·활동 등록 버튼이 보입니다. 실제 요청 권한은 서버가 확인합니다.

## 로컬 실행

Node.js 20.19 이상인 20.x 또는 22.12 이상과 npm이 필요합니다. 먼저 [백엔드 실행 안내](https://github.com/2026-WebService-CAMP/WSD-Club-Management#readme)에 따라 MariaDB와 Spring Boot를 시작합니다.

1. 저장소 루트에 `.env.local`을 만듭니다.

   ```dotenv
   VITE_REAL_API=auth
   BACKEND_URL=http://localhost:8080
   ```

2. 같은 폴더에서 의존성을 설치하고 개발 서버를 실행합니다.

   ```bash
   npm ci
   npm run dev -- --port 5173 --strictPort
   ```

3. [로컬 로그인 화면](http://localhost:5173/login)을 엽니다. Google OAuth 웹 클라이언트의 승인된 리디렉션 URI는 `http://localhost:5173/login/oauth2/code/google`입니다.

**화면만 미리 보기** — macOS에서는 `VITE_REAL_API=demo npm run dev`로 데모 로그인을 사용할 수 있습니다. CAMP는 동아리 관리자, 포커스와 어쿠스틱은 회원으로 표시됩니다. 이 설정은 로그인만 모의 처리합니다. 회원·활동 등은 실제 API를 호출하므로 유효한 서버 세션이 없으면 조회와 저장에 실패할 수 있습니다.

## 서버 연결

[Vite 설정](vite.config.js)은 개발 중 `/api`, `/oauth2`, `/login/oauth2`, `/logout`을 백엔드로 전달합니다. 배포 환경에서는 [vercel.json](vercel.json)의 rewrite가 같은 역할을 합니다.

- 로그인 후 `GET /api/auth/me`에서 계정과 `clubs` 목록을 받습니다. 계정의 `ROLE_ADMIN`은 전체 관리자이며, 각 동아리의 `CLUB_ADMIN`과 `MEMBER`는 해당 동아리 안에서만 적용됩니다.
- [공통 요청 코드](src/api/client.js)가 동아리별 API 요청에 `X-Club-Id`를 추가합니다. 변경 요청에는 `XSRF-TOKEN` 쿠키에서 읽은 값을 `X-XSRF-TOKEN` 헤더에도 담습니다.
- 전체 관리자의 관리자 지정·해제 요청은 `PATCH /api/members/{id}/role`에 회원 이메일과 `clubAdmin` 값을 보냅니다.

## 빌드와 배포

```bash
npm run build
npm run preview
```

Vercel에서는 Vite 프리셋, 빌드 명령 `npm run build`, 출력 폴더 `dist`를 사용합니다. 환경변수 `VITE_REAL_API=auth`를 등록하고 재배포합니다. DB 비밀번호와 Google 클라이언트 시크릿은 백엔드에서만 관리합니다.

현재 Google 배포 콜백은 `https://wsd-club-management-front.vercel.app/login/oauth2/code/google`입니다. 도메인을 바꾸면 Google 리디렉션 URI와 Render의 `FRONTEND_URL`, `OAUTH_REDIRECT_BASE`도 맞춥니다. 백엔드 주소를 변경할 때는 `vercel.json`의 목적지를 수정합니다.

## 확인할 항목

- 로그인 후 소속이 없으면 회원 등록 안내가 나타나는지 확인합니다. 등록을 마친 뒤 **목록 새로고침**을 누릅니다.
- 한 계정으로 관리자 동아리와 회원 동아리를 오가며 등록 버튼과 목록이 함께 바뀌는지 확인합니다.
- 전체 관리자가 권한을 변경한 뒤 해당 회원의 동아리 선택 화면에서 목록을 새로고침해 새 역할을 확인합니다.
- API가 401을 반환하면 다시 로그인합니다. 403이면 현재 동아리의 권한과 요청 헤더를 확인합니다.

`npm run check:api`는 인증 세션과 동아리 헤더를 보내지 않는 기존 스크립트입니다. 실행 중 임시 회원 등록과 삭제를 시도하므로 운영 서버에는 사용하지 마세요.

## 소스 구조

| 경로 | 내용 |
| --- | --- |
| [src/auth](src/auth) | 로그인 상태, 역할, 접근 제한 |
| [src/api](src/api) | HTTP 요청과 기능별 API |
| [src/pages](src/pages) | 로그인, 동아리 프로필, 대시보드, 회원·활동 화면 |
| [src/features](src/features) | 출석, 보고서, 파일 처리 |
| [src/components](src/components) | 공통 레이아웃, 폼, 대화상자, 페이지네이션 |
| [src/styles](src/styles) | 공통 색상, 반응형 레이아웃, 프로필과 화면 전환 |

React, React Router, Vite, JavaScript를 사용하며 글꼴은 Pretendard(SIL OFL)입니다.
