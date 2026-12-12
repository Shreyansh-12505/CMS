import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getPublishedPosts } from "../../api/post.api";
import PageContainer from "../../components/layout/PageContainer";
import FilterBar from "../../components/posts/FilterBar";
import Pagination from "../../components/posts/Pagination";
import PostRow from "../../components/posts/PostRow";
import "./HomePage.scss";

const DEFAULT_CATEGORIES = ["backend", "architecture", "devops"];
const PAGE_LIMIT = 10;

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const queryCategory = searchParams.get("category") || "all";
  const querySearch = searchParams.get("search") || "";
  const queryPage = Math.max(1, Number(searchParams.get("page")) || 1);

  const [searchInput, setSearchInput] = useState(querySearch);
  const [posts, setPosts] = useState([]);
  const [knownCategories, setKnownCategories] = useState(DEFAULT_CATEGORIES);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalPosts: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setSearchInput(querySearch);
  }, [querySearch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const normalizedInput = searchInput.trim();
      if (normalizedInput === querySearch) return;

      const next = new URLSearchParams(searchParams);
      if (normalizedInput) {
        next.set("search", normalizedInput);
      } else {
        next.delete("search");
      }
      next.set("page", "1");
      setSearchParams(next, { replace: true });
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput, querySearch, searchParams, setSearchParams]);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPublishedPosts({
        page: queryPage,
        limit: PAGE_LIMIT,
        category: queryCategory,
        search: querySearch,
      });

      setPosts(data.posts);
      setPagination({
        currentPage: data.currentPage,
        totalPages: data.totalPages || 1,
        totalPosts: data.totalPosts,
      });

      const discovered = data.posts
        .map((item) => item.category?.trim().toLowerCase())
        .filter(Boolean);
      if (discovered.length > 0) {
        setKnownCategories((prev) =>
          Array.from(new Set([...prev, ...discovered]))
        );
      }
    } catch (err) {
      setError({
        status: err.response?.status,
        message:
          err.response?.data?.message ||
          "Unable to reach server. Please retry.",
      });
    } finally {
      setLoading(false);
    }
  }, [queryPage, queryCategory, querySearch]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const categories = useMemo(
    () => ["all", ...knownCategories],
    [knownCategories]
  );

  const handleSelectCategory = (category) => {
    const next = new URLSearchParams(searchParams);
    if (category === "all") {
      next.delete("category");
    } else {
      next.set("category", category);
    }
    next.set("page", "1");
    setSearchParams(next);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    const next = new URLSearchParams(searchParams);
    next.delete("search");
    next.set("page", "1");
    setSearchParams(next);
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setSearchParams({});
  };

  const handlePageChange = (nextPage) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(nextPage));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const hasActiveFilters = Boolean(querySearch) || queryCategory !== "all";

  return (
    <PageContainer className="home-page">
      <header className="home-page__header">
        <h1 className="home-page__title">Engineering Notes &amp; Architecture</h1>
        <p className="home-page__subtitle">
          Technical write-ups on backend systems, APIs, and infrastructure.
        </p>
      </header>

      <FilterBar
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        onClearSearch={handleClearSearch}
        categories={categories}
        selectedCategory={queryCategory}
        onSelectCategory={handleSelectCategory}
      />

      {loading && (
        <div className="home-page__list" aria-busy="true" aria-label="Loading articles">
          {[1, 2, 3, 4].map((index) => (
            <div key={index} className="home-page__skeleton-row">
              <div className="home-page__skeleton-meta">
                <div
                  className="skeleton-bar"
                  style={{ width: "84px", height: "12px" }}
                />
                <div
                  className="skeleton-bar"
                  style={{ width: "96px", height: "12px" }}
                />
              </div>
              <div
                className="skeleton-bar"
                style={{ width: "62%", height: "22px" }}
              />
              <div
                className="skeleton-bar"
                style={{ width: "86%", height: "15px" }}
              />
              <div className="home-page__skeleton-tags">
                <div
                  className="skeleton-bar"
                  style={{ width: "56px", height: "12px" }}
                />
                <div
                  className="skeleton-bar"
                  style={{ width: "68px", height: "12px" }}
                />
                <div
                  className="skeleton-bar"
                  style={{ width: "48px", height: "12px" }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="state-panel">
          <h2 className="state-panel__title">
            {error.status === 401
              ? "Sign in required to load articles"
              : "Unable to load articles"}
          </h2>
          <p className="state-panel__message">
            {error.status === 401
              ? "This backend requires an active session to view published articles."
              : "Unable to reach server. Please retry."}
          </p>
          <div className="state-panel__actions">
            {error.status === 401 && (
              <Link to="/login" className="btn btn--primary">
                Sign in
              </Link>
            )}
            <button
              type="button"
              className="btn btn--secondary"
              onClick={fetchPosts}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="state-panel">
          <h2 className="state-panel__title">No matching articles</h2>
          <p className="state-panel__message">
            No published articles match your filters.
          </p>
          {hasActiveFilters && (
            <div className="state-panel__actions">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={handleResetFilters}
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      )}

      {!loading && !error && posts.length > 0 && (
        <>
          <div className="home-page__list">
            {posts.map((post) => (
              <PostRow key={post._id} post={post} />
            ))}
          </div>

          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            totalPosts={pagination.totalPosts}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </PageContainer>
  );
}

