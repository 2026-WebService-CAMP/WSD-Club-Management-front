export function Loading() {
  return <div className="state" role="status">불러오는 중</div>;
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="state" role="alert">
      <strong>{error.message}</strong>
      {onRetry && <button type="button" className="btn btn-line" onClick={onRetry}>다시 시도</button>}
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="state">
      <strong>{title}</strong>
      {children}
    </div>
  );
}
