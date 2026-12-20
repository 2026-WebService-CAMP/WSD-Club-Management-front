# CAMP Frontend

동아리 회원·활동 관리 서비스의 React 화면입니다. (Vite + JavaScript)

## 실행

Node.js 20.19 이상 또는 22.12 이상이 필요합니다.

### 백엔드와 연결해서 실행

터미널 1 — MariaDB와 Spring Boot (Docker Desktop 실행 필요, Java 17)

```bash
bash scripts/run-backend.sh /path/to/WSD-Club-Management
```

터미널 2 — 프론트엔드

`.env`는 저장소에 올리지 않습니다. 처음 한 번 프로젝트 폴더에 만듭니다.

```
VITE_REAL_API=auth
BACKEND_URL=http://localhost:8080
```

Vercel에도 환경변수 `VITE_REAL_API=auth`를 등록합니다.

```bash
npm install
npm run dev          # http://localhost:5173
```

터미널 3 — 연결 확인 (선택)

```bash
npm run check:api
```

## 연결 상태

| 영역 | 연결 |
|---|---|
| 회원 `members` | 실제 API |
| 활동 `activities` | 실제 API |
| 출석 `attendances` | 실제 API |
| 첨부파일 `attachments` | 실제 API |
| 로그인 `auth` | Google 로그인 (`VITE_REAL_API`에 `auth`가 없으면 데모 로그인) |

- 브라우저 → `localhost:5173/api/...` → Vite proxy → `localhost:8080/api/...`
- 백엔드에 CORS 설정이 없어 proxy를 사용합니다. 포트가 다르면 `.env`의 `BACKEND_URL`을 바꿉니다.

## 아직 없는 API의 계약

프론트엔드는 아래 형태를 기대합니다. 오류는 `{ "code": "...", "message": "..." }` 입니다.

| Method | Endpoint | 요청 | 성공 응답 |
|---|---|---|---|
| GET | `/api/activities?title&page&size&sort` | | 200 Page<ActivityResponse> |
| GET | `/api/activities/{id}` | | 200 ActivityResponse |
| POST | `/api/activities` | ActivityRequest | 201 ActivityResponse |
| PUT | `/api/activities/{id}` | ActivityRequest 전체 | 200 ActivityResponse |
| DELETE | `/api/activities/{id}` | | 204 |
| GET | `/api/activities/{id}/attendances?page&size` | | 200 Page<AttendanceResponse> |
| POST | `/api/activities/{id}/attendances` | `{ memberId, status }` | 201 AttendanceResponse |
| PUT | `/api/attendances/{id}` | `{ status }` | 200 AttendanceResponse |
| DELETE | `/api/attendances/{id}` | | 204 |
| GET | `/api/activities/{id}/attachments` | | 200 AttachmentResponse[] |
| POST | `/api/activities/{id}/attachments` | multipart `files` | 201 AttachmentResponse[] |
| GET | `/api/attachments/{id}/download` | | 200 파일 |

- `activityDate`는 `YYYY-MM-DD` (현재 DTO의 `LocalDate`)
- 파일 업로드를 구현할 때는 `spring.servlet.multipart.max-file-size`, `max-request-size`를 설정합니다.
- 내용·보고서는 255자로 제한했습니다. Entity 컬럼을 늘리면 `src/lib/constants.js`의 `TEXT_LIMIT`도 바꿉니다.

## 로그인 (Google OAuth2 + OpenID Connect)

첫 화면은 `/login`입니다. 로그인하지 않은 사용자가 다른 주소를 열면 `/login`으로 이동하고, 로그인 후 `/clubs`에서 이용할 동아리를 선택합니다.

서버에서 `CAMP_DEMO_MODE=true`이면 인증된 모든 Google 계정에 God's fellows와 한방스윙스만 표시합니다. Vercel의 `VITE_REAL_API=auth`는 그대로 유지합니다. 운영 모드에서는 서버의 소속 목록을 사용합니다.

- `auth`가 `VITE_REAL_API`에 없으면 **데모 로그인**입니다. 버튼을 누르면 Google 인증 없이 `데모 회원`으로 들어갑니다.
- `auth`를 켜면 Spring Security OAuth2 Login(OIDC, scope `openid profile email`)과 연결합니다. 프론트엔드는 아래 동작을 기대합니다.

| 동작 | 경로 | 백엔드에 필요한 동작 |
|---|---|---|
| 로그인 시작 | `GET /oauth2/authorization/google` | Spring Security 기본 경로 |
| Google 콜백 | `GET /login/oauth2/code/google` | 성공 시 `/`로, 실패 시 `/login?error`로 리다이렉트 |
| 로그인 사용자 | `GET /api/auth/me` | 200 `{ "name", "email", "picture", "role", "clubs", "demo" }` (`role`: `ADMIN` 또는 `MEMBER`) / 로그인 안 됨 401 |
| 로그아웃 | `POST /logout` | 세션 종료 |
| 그 밖의 `/api/**` | | 로그인 안 됨 → 리다이렉트가 아니라 **401** |

- CSRF를 켜면 `CookieCsrfTokenRepository.withHttpOnlyFalse()`를 사용합니다. 프론트엔드는 `XSRF-TOKEN` 쿠키 값을 `X-XSRF-TOKEN` 헤더로 보냅니다(POST·PUT·DELETE, 로그아웃). CSRF를 끄면 헤더 없이 동작합니다.
- Google은 OIDC 로그아웃(end_session) 엔드포인트를 제공하지 않으므로 로그아웃은 CAMP 세션만 종료합니다.
- `@handong.ac.kr` 도메인 검사는 백엔드에서 합니다. (ID 토큰의 `email`, `email_verified`, 필요하면 `hd` claim) 프론트엔드는 안내 문구만 보여 줍니다.
- `/oauth2`, `/login/oauth2`, `/logout`도 `/api`처럼 Vite proxy와 `vercel.json` rewrite로 백엔드에 전달합니다. 세션 쿠키가 프론트 도메인에 저장되도록 하기 위해서입니다.
- 이 방식이면 Google Cloud Console의 승인된 리디렉션 URI는 프론트 주소 기준입니다. 예: `https://wsd-club-management-front.vercel.app/login/oauth2/code/google`, `http://localhost:5173/login/oauth2/code/google`
- 백엔드는 `server.forward-headers-strategy=framework`를 사용하고, Render 환경변수 `OAUTH_REDIRECT_BASE`에 프론트 주소를 넣어 콜백이 프론트 도메인으로 돌아오게 합니다.

### 역할: 운영진 / 회원

| 기능 | 운영진(admin) | 회원(member) |
|---|---|---|
| 대시보드 | 보기 + 활동·회원 빠른 등록 | 보기 |
| 회원 | 등록·수정·삭제, 학번·연락처 보기 | 이름·학부만 보기 |
| 활동 | 등록·수정·삭제 | 보기 |
| 활동 상세 탭 | 출석 체크 → 보고서 작성(작성/미리보기) → 파일 업로드 | 보고서 미리보기 → 출석 현황 → 파일 다운로드 |

- 역할은 `/api/auth/me`의 `role`로 정해집니다. 백엔드 환경변수 `ADMIN_EMAILS`에 있는 계정은 운영진, 나머지 계정은 선택한 동아리의 `role`에 따라 권한이 정해집니다.
- 화면의 역할 구분은 **표시용**입니다. 회원이 수정 API를 직접 호출하지 못하도록 백엔드에서 `hasRole('ADMIN')` 등으로 반드시 막아야 합니다.

로그인 직후에는 검은 패널이 화면 전체로 펼쳐져 환영 문구를 보여 준 뒤, 대시보드의 왼쪽 메뉴 자리로 줄어듭니다. (View Transition API, 미지원 브라우저는 페이드 등장, 동작 줄이기 설정 시 바로 이동)

## 구조

```
src/
  api/         HTTP 클라이언트, 영역별 API
  auth/        로그인 상태(AuthContext), 역할(roles), 접근 제한(RequireAuth), 확인 화면(Splash)
  components/  레이아웃, 대화상자, 폼, 페이지네이션
  features/    출석, 보고서, 파일, 활동 카드
  pages/       로그인, 대시보드, 회원, 활동, 활동 상세
  styles/      tokens.css(색·글꼴), layout.css, components.css, login.css, motion.css(화면 전환)
```

글꼴은 Pretendard(SIL OFL)를 사용합니다.
