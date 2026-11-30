export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const two = (n) => String(n).padStart(2, '0');
  return (
    <nav className="pagination" aria-label="페이지 이동">
      <button type="button" className="btn btn-line" disabled={page <= 0} onClick={() => onChange(page - 1)}>이전</button>
      <span className="page-count"><b>{two(page + 1)}</b> / {two(totalPages)}</span>
      <button type="button" className="btn btn-line" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>다음</button>
    </nav>
  );
}
