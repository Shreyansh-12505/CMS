import "./Pagination.scss";

export default function Pagination({
  currentPage,
  totalPages,
  totalPosts,
  onPageChange,
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="pagination">
      <span className="pagination__info">
        Page {currentPage} of {totalPages} ({totalPosts}{" "}
        {totalPosts === 1 ? "article" : "articles"})
      </span>

      <div className="pagination__controls">
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          &larr; Prev
        </button>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next &rarr;
        </button>
      </div>
    </div>
  );
}

