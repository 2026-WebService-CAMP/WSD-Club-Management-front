export const ATTENDANCE_STATUSES = ['출석', '지각', '결석', '공결'];

// 현재 백엔드의 description, reportContent는 길이 지정이 없는 String(기본 VARCHAR 255)이다.
// Entity에 @Lob 등을 적용하면 이 값을 늘리면 된다.
export const TEXT_LIMIT = 255;
