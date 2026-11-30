import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * 비동기 조회 상태를 관리한다. deps가 바뀌면 다시 조회하고,
 * 늦게 도착한 이전 응답은 버린다.
 */
export function useAsync(load, deps) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const ticket = ++latest.current;
    setState((prev) => ({ ...prev, error: null, loading: true }));
    try {
      const data = await load();
      if (ticket === latest.current) setState({ data, error: null, loading: false });
    } catch (error) {
      if (ticket === latest.current) setState({ data: null, error, loading: false });
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...state, reload };
}
