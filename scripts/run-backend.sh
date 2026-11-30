#!/usr/bin/env bash
# 백엔드 소스를 수정하지 않고, 환경 변수로 DB 접속 정보와 테이블 생성 옵션을 넘겨 실행한다.
# 사용법: bash scripts/run-backend.sh <백엔드 폴더 경로>
set -euo pipefail

BACKEND_DIR="${1:?사용법: bash scripts/run-backend.sh <백엔드 폴더 경로>}"
cd "$BACKEND_DIR"

# compose.yaml의 MariaDB (호스트 포트 3307)
docker compose up -d mariadb
echo "MariaDB 준비를 기다리는 중..."
tries=0
until docker compose exec -T mariadb mariadb -uweek12 -pweek12_local_only week12 -e 'SELECT 1' >/dev/null 2>&1; do
  tries=$((tries + 1))
  if [ "$tries" -ge 60 ]; then echo "MariaDB에 연결하지 못했습니다. docker compose logs mariadb 를 확인하세요."; exit 1; fi
  sleep 2
done

export DB_URL="${DB_URL:-jdbc:mariadb://localhost:3307/week12}"
export DB_USERNAME="${DB_USERNAME:-week12}"
export DB_PASSWORD="${DB_PASSWORD:-week12_local_only}"
# application.properties에 ddl-auto가 없어 빈 DB에는 테이블이 생기지 않는다. (로컬 개발용)
export SPRING_JPA_HIBERNATE_DDLAUTO="${SPRING_JPA_HIBERNATE_DDLAUTO:-update}"

bash ./gradlew bootRun
