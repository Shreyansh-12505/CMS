import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { deletePost, getAllPosts, updatePost } from "../../api/post.api";
import PageContainer from "../../components/layout/PageContainer";
import ConfirmModal from "../../components/ui/ConfirmModal";
import StatusBadge from "../../components/ui/StatusBadge";
import "./AdminDashboard.scss";

export default function AdminDashboard() {
  const [posts, setPosts] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [togglingId, setTogglingId] = useState(null);
  const [postToDelete, setPostToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAllPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllPosts();
      setPosts(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch posts from server."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllPosts();
  }, [fetchAllPosts]);

  const metrics = useMemo(() => {
    const publishedCount = posts.filter(
      (post) => post.status === "published"
    ).length;
    const draftCount = posts.length - publishedCount;
    return {
      total: posts.length,
      published: publishedCount,
      drafts: draftCount,
    };
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (statusFilter === "all") return posts;
    return posts.filter((post) => post.status === statusFilter);
  }, [posts, statusFilter]);

  const handleToggleStatus = async (post) => {
    setActionError("");
    const nextStatus = post.status === "published" ? "draft" : "published";
    const previousPosts = posts;

    setTogglingId(post._id);
    setPosts((current) =>
      current.map((item) =>
        item._id === post._id ? { ...item, status: nextStatus } : item
      )
    );

    try {
      const updated = await updatePost(post._id, {
        title: post.title,
        body: post.body,
        summary: post.summary,
        slug: post.slug,
        category: post.category,
        tags: post.tags,
        status: nextStatus,
      });

      if (updated) {
        setPosts((current) =>
          current.map((item) => (item._id === post._id ? updated : item))
        );
      }
    } catch (err) {
      setPosts(previousPosts);
      setActionError(
        err.response?.data?.message || "Failed to update post status."
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!postToDelete) return;
    setActionError("");
    setDeleting(true);
    try {
      await deletePost(postToDelete._id);
      setPosts((current) =>
        current.filter((item) => item._id !== postToDelete._id)
      );
      setPostToDelete(null);
    } catch (err) {
      setActionError(err.response?.data?.message || "Failed to delete post.");
      setPostToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <PageContainer className="admin-dashboard">
      <div className="admin-dashboard__header">
        <h1 className="admin-dashboard__title">Content Management</h1>
        <Link to="/admin/new" className="btn btn--primary">
          + New Post
        </Link>
      </div>

      <section className="admin-dashboard__metrics" aria-label="Post summary">
        <div className="admin-dashboard__metric-card">
          <span className="admin-dashboard__metric-label">Total Posts</span>
          <span className="admin-dashboard__metric-value">{metrics.total}</span>
        </div>
        <div className="admin-dashboard__metric-card">
          <span className="admin-dashboard__metric-label">Published</span>
          <span className="admin-dashboard__metric-value">
            {metrics.published}
          </span>
        </div>
        <div className="admin-dashboard__metric-card">
          <span className="admin-dashboard__metric-label">Drafts</span>
          <span className="admin-dashboard__metric-value">{metrics.drafts}</span>
        </div>
      </section>

      {actionError && (
        <div
          className="alert alert--error admin-dashboard__alert-space"
          role="alert"
        >
          <span>{actionError}</span>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setActionError("")}
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="admin-dashboard__filters">
        <span className="admin-dashboard__filter-label">Filter:</span>
        <button
          type="button"
          className={`admin-dashboard__filter-btn${
            statusFilter === "all" ? " admin-dashboard__filter-btn--active" : ""
          }`}
          onClick={() => setStatusFilter("all")}
        >
          All ({metrics.total})
        </button>
        <button
          type="button"
          className={`admin-dashboard__filter-btn${
            statusFilter === "published"
              ? " admin-dashboard__filter-btn--active"
              : ""
          }`}
          onClick={() => setStatusFilter("published")}
        >
          Published ({metrics.published})
        </button>
        <button
          type="button"
          className={`admin-dashboard__filter-btn${
            statusFilter === "draft"
              ? " admin-dashboard__filter-btn--active"
              : ""
          }`}
          onClick={() => setStatusFilter("draft")}
        >
          Drafts ({metrics.drafts})
        </button>
      </div>

      {loading && (
        <div className="admin-dashboard__table-wrap" aria-busy="true">
          <table className="admin-dashboard__table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5].map((row) => (
                <tr key={row}>
                  <td>
                    <div
                      className="skeleton-bar"
                      style={{ width: "68%", height: "16px" }}
                    />
                  </td>
                  <td>
                    <div
                      className="skeleton-bar"
                      style={{ width: "76px", height: "14px" }}
                    />
                  </td>
                  <td>
                    <div
                      className="skeleton-bar"
                      style={{ width: "84px", height: "22px" }}
                    />
                  </td>
                  <td>
                    <div
                      className="skeleton-bar"
                      style={{ width: "96px", height: "24px" }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && error && (
        <div className="alert alert--error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={fetchAllPosts}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="state-panel">
          <h2 className="state-panel__title">No posts yet</h2>
          <p className="state-panel__message">
            No posts yet. Create your first article.
          </p>
          <div className="state-panel__actions">
            <Link to="/admin/new" className="btn btn--primary">
              + New post
            </Link>
          </div>
        </div>
      )}

      {!loading && !error && posts.length > 0 && filteredPosts.length === 0 && (
        <div className="state-panel">
          <h2 className="state-panel__title">No matching posts</h2>
          <p className="state-panel__message">
            No {statusFilter} articles found.
          </p>
          <div className="state-panel__actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => setStatusFilter("all")}
            >
              Show all
            </button>
          </div>
        </div>
      )}

      {!loading && !error && filteredPosts.length > 0 && (
        <div className="admin-dashboard__table-wrap">
          <table className="admin-dashboard__table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPosts.map((post) => (
                <tr key={post._id}>
                  <td>
                    <span className="admin-dashboard__post-title">
                      {post.title}
                    </span>
                    <span className="admin-dashboard__post-slug">
                      /{post.slug}
                    </span>
                  </td>
                  <td>
                    <span className="admin-dashboard__category">
                      {post.category || "—"}
                    </span>
                  </td>
                  <td>
                    <StatusBadge
                      status={post.status}
                      onClick={() => handleToggleStatus(post)}
                      disabled={togglingId === post._id}
                      title={
                        post.status === "published"
                          ? "Click to revert to draft"
                          : "Click to publish"
                      }
                    />
                  </td>
                  <td>
                    <div className="admin-dashboard__row-actions">
                      <Link
                        to={`/admin/edit/${post._id}`}
                        className="btn btn--ghost btn--sm"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm admin-dashboard__action-danger"
                        onClick={() => setPostToDelete(post)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(postToDelete)}
        title="Delete post"
        message={
          postToDelete
            ? `Delete '${postToDelete.title}'? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPostToDelete(null)}
      />
    </PageContainer>
  );
}

