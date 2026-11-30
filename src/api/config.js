const real = (import.meta.env.VITE_REAL_API ?? 'members')
  .split(',')
  .map((v) => v.trim())
  .filter(Boolean);

/** 해당 영역이 실제 백엔드를 사용하는지 여부 */
export const isReal = (area) => real.includes(area);
