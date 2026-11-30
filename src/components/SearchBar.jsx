export default function SearchBar({ onSearch, onReset, children }) {
  return (
    <form
      className="search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(new FormData(event.currentTarget));
      }}
      onReset={onReset}
    >
      {children}
      <button type="submit" className="btn btn-solid">검색</button>
      <button type="reset" className="btn-text">초기화</button>
    </form>
  );
}
