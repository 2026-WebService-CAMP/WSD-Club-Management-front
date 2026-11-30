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

```bash
npm install
npm run dev          # http://localhost:5173
```

터미널 3 — 연결 확인 (선택)

```bash
npm run check:api
```

### 백엔드 없이 화면만 보기

```bash
npm run demo
```

## 연결 상태

| 영역 | 백엔드 Controller | 기본 설정 |
|---|---|---|
| 회원 `members` | 있음 | 실제 API |
| 활동 `activities` | 없음 | 가짜 데이터 |
| 출석 `attendances` | 없음 | 가짜 데이터 |
| 첨부파일 `attachments` | 없음 | 가짜 데이터 |

- 브라우저 → `localhost:5173/api/...` → Vite proxy → `localhost:8080/api/...`
- 백엔드에 CORS 설정이 없어 proxy를 사용합니다. 포트가 다르면 `.env`의 `BACKEND_URL`을 바꿉니다.
- 가짜 데이터는 새로고침하면 초기화됩니다.

백엔드에 API를 추가하면 `.env`에 이름을 추가하고 개발 서버를 다시 시작합니다.

```
VITE_REAL_API=members,activities
```

출석 화면은 활동 id를 사용하므로 `attendances`, `attachments`는 `activities`를 연결한 뒤 켭니다.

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

## 구조

```
src/
  api/         HTTP 클라이언트, 영역별 API, mock/
  components/  레이아웃, 대화상자, 폼, 페이지네이션
  features/    출석, 보고서, 파일, 활동 카드
  pages/       대시보드, 회원, 활동, 활동 상세
  styles/      tokens.css(색·글꼴), layout.css, components.css
```

글꼴은 Pretendard(SIL OFL)를 사용합니다.
