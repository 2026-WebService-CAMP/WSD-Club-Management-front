/** 로그인 상태를 확인하는 동안 보이는 화면. 로그인 화면의 검은 패널과 같은 모양이다. */
export default function Splash({ error, onRetry }) {
  return (
    <div className="splash">
      <span className="brand splash-brand" aria-hidden="true">CAMP<span className="brand-dot" /></span>
      {error ? (
        <div className="splash-error" role="alert">
          <strong>{error.message}</strong>
          <button type="button" className="btn btn-signal" onClick={onRetry}>다시 시도</button>
        </div>
      ) : (
        <span className="splash-pulse" role="status"><span className="sr-only">로그인 상태 확인 중</span></span>
      )}
    </div>
  );
}
