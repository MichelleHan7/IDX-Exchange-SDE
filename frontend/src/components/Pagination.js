
import "./Pagination.css";

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}) {
  // Pagination adds no value when there are zero or one pages.
  if (totalPages <= 1) {
    return null;
  }

  // A Set guarantees unique page numbers even when the current
  // page or its neighbors overlap the first or last page.
  const pageSet = new Set([1, totalPages]);

  // Keep the current page and its immediate neighbors visible.
  // Clamp the range to avoid generating invalid page numbers.
  for (
    let page = Math.max(1, currentPage - 1);
    page <= Math.min(totalPages, currentPage + 1);
    page++
  ) {
    pageSet.add(page);
  }

  // Numeric sorting ensures page buttons appear in ascending
  // order rather than JavaScript's default string order.
  const sortedPages = [...pageSet].sort((a, b) => a - b);

  const pages = [];

  sortedPages.forEach((page, index) => {
    if (index > 0) {
      const previous = sortedPages[index - 1];
      const gap = page - previous;

      // A gap of two means exactly one page is missing,
      // so displaying that page is more useful than an ellipsis.
      if (gap === 2) {
        pages.push(previous + 1);
      } else if (gap > 2) {
        // Larger gaps are collapsed to keep the navigation
        // compact regardless of the number of search results.
        pages.push("...");
      }
    }

    pages.push(page);
  });

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Previous
      </button>

      {pages.map((page, index) => {
        if (page === "...") {
          return (
            <span
              key={`ellipsis-${index}`}
              className="pagination-ellipsis"
            >
              ...
            </span>
          );
        }

        return (
          <button
            type="button"
            key={page}
            className={page === currentPage ? "active" : ""}
            aria-current={page === currentPage ? "page" : undefined}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next
      </button>
    </nav>
  );
}

export default Pagination;
