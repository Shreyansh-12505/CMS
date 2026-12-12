import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getPostBySlug } from "../../api/post.api";
import { estimateReadTime, formatDate } from "../../utils/format";
import "./PostDetailPage.scss";

export default function PostDetailPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPost = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPostBySlug(slug);
      setPost(data);
    } catch (err) {
      setError({
        status: err.response?.status,
        message: err.response?.data?.message || "Unable to load article.",
      });
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  return (
    <article className="post-detail">
      <Link to="/" className="post-detail__back">
        &larr; Back to articles
      </Link>

      {loading && (
        <div className="post-detail__skeleton" aria-busy="true">
          <div
            className="skeleton-bar"
            style={{ width: "45%", height: "14px" }}
          />
          <div
            className="skeleton-bar"
            style={{ width: "85%", height: "36px" }}
          />
          <div
            className="skeleton-bar"
            style={{ width: "70%", height: "20px", marginBottom: "16px" }}
          />
          <div
            className="skeleton-bar"
            style={{ width: "100%", height: "16px" }}
          />
          <div
            className="skeleton-bar"
            style={{ width: "96%", height: "16px" }}
          />
          <div
            className="skeleton-bar"
            style={{ width: "92%", height: "16px" }}
          />
          <div
            className="skeleton-bar"
            style={{ width: "98%", height: "16px" }}
          />
          <div
            className="skeleton-bar"
            style={{ width: "84%", height: "16px" }}
          />
          <div
            className="skeleton-bar"
            style={{ width: "65%", height: "16px" }}
          />
        </div>
      )}

      {!loading && error && error.status === 404 && (
        <div className="state-panel">
          <h1 className="state-panel__title">
            Article not found or not yet published
          </h1>
          <p className="state-panel__message">
            The requested article does not exist or is currently saved as a
            draft.
          </p>
          <div className="state-panel__actions">
            <Link to="/" className="btn btn--secondary">
              Back to articles
            </Link>
          </div>
        </div>
      )}

      {!loading && error && error.status !== 404 && (
        <div className="state-panel">
          <h1 className="state-panel__title">
            {error.status === 401
              ? "Sign in required"
              : "Unable to load article"}
          </h1>
          <p className="state-panel__message">
            {error.status === 401
              ? "Please sign in to read this article."
              : error.message}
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
              onClick={fetchPost}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {!loading && !error && post && (
        <>
          <div className="post-detail__meta">
            <span className="post-detail__category">
              {post.category || "uncategorized"}
            </span>
            <span>&middot;</span>
            <span>{formatDate(post.createdAt)}</span>
            {post.author?.username && (
              <>
                <span>&middot;</span>
                <span>BY {post.author.username}</span>
              </>
            )}
            <span>&middot;</span>
            <span>{estimateReadTime(post.body)}</span>
          </div>

          <h1 className="post-detail__title">{post.title}</h1>
          <p className="post-detail__summary">{post.summary}</p>

          <hr className="post-detail__divider" />

          <div className="post-detail__body">{post.body}</div>

          {Array.isArray(post.tags) && post.tags.length > 0 && (
            <>
              <hr className="post-detail__divider" />
              <footer className="post-detail__tags">
                <span className="post-detail__tags-label">Tags:</span>
                {post.tags.map((tag) => (
                  <span key={tag} className="post-detail__tag">
                    {tag}
                  </span>
                ))}
              </footer>
            </>
          )}
        </>
      )}
    </article>
  );
}

