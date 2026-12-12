import "./FilterBar.scss";

export default function FilterBar({
  searchValue,
  onSearchChange,
  onClearSearch,
  categories,
  selectedCategory,
  onSelectCategory,
}) {
  return (
    <div className="filter-bar">
      <div className="filter-bar__search">
        <input
          type="text"
          className="filter-bar__input"
          placeholder="Search articles by title or summary..."
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          aria-label="Search articles"
        />
        {searchValue && (
          <button
            type="button"
            className="filter-bar__clear"
            onClick={onClearSearch}
            aria-label="Clear search"
            title="Clear search"
          >
            &times;
          </button>
        )}
      </div>

      <div
        className="filter-bar__categories"
        role="tablist"
        aria-label="Filter by category"
      >
        {categories.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`filter-bar__tab${
                isActive ? " filter-bar__tab--active" : ""
              }`}
              onClick={() => onSelectCategory(category)}
            >
              {category === "all" ? "All" : category}
            </button>
          );
        })}
      </div>
    </div>
  );
}

