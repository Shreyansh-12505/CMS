import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createPost, getAllPosts, updatePost } from "../../api/post.api";
import PageContainer from "../../components/layout/PageContainer";
import { generateSlug } from "../../utils/format";
import "./PostEditorPage.scss";

const CATEGORY_PRESETS = ["backend", "architecture", "devops", "frontend"];
const SUMMARY_MAX_LENGTH = 240;

export default function PostEditorPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("backend");
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [status, setStatus] = useState("draft");

  const [initialLoading, setInitialLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!isEdit) return;

    let active = true;
    async function loadPost() {
      setInitialLoading(true);
      setLoadError("");
      try {
        const allPosts = await getAllPosts();
        const found = allPosts.find((item) => item._id === id);
        if (!active) return;

        if (!found) {
          setLoadError("Post not found.");
          return;
        }

        setTitle(found.title || "");
        setSummary(found.summary || "");
        setBody(found.body || "");
        setCategory(found.category || "");
        setTags(Array.isArray(found.tags) ? found.tags : []);
        setStatus(found.status === "published" ? "published" : "draft");
      } catch (err) {
        if (!active) return;
        setLoadError(
          err.response?.data?.message || "Unable to load post details."
        );
      } finally {
        if (active) setInitialLoading(false);
      }
    }

    loadPost();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const slugPreview = useMemo(() => generateSlug(title), [title]);

  const addTag = (rawValue) => {
    const cleaned = rawValue.trim().toLowerCase();
    if (!cleaned) return;
    setTags((prev) => (prev.includes(cleaned) ? prev : [...prev, cleaned]));
    setTagInput("");
  };

  const handleTagKeyDown = (event) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag(tagInput.replace(/,/g, ""));
    } else if (event.key === "Backspace" && !tagInput && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1));
    }
  };

  const removeTag = (tagToRemove) => {
    setTags((prev) => prev.filter((item) => item !== tagToRemove));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");

    const pendingTag = tagInput.trim().toLowerCase().replace(/,/g, "");
    const finalTags = pendingTag
      ? Array.from(new Set([...tags, pendingTag]))
      : tags;

    if (!title.trim() || !summary.trim() || !body.trim()) {
      setSubmitError("Title, summary, and body are required.");
      return;
    }

    if (finalTags.length === 0) {
      setSubmitError("Add at least one tag before saving.");
      return;
    }

    if (pendingTag) {
      setTags(finalTags);
      setTagInput("");
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        summary: summary.trim(),
        body: body.trim(),
        category: category.trim().toLowerCase() || undefined,
        tags: finalTags,
        status,
      };

      if (isEdit) {
        await updatePost(id, {
          ...payload,
          slug: slugPreview,
        });
      } else {
        await createPost(payload);
      }

      navigate("/admin");
    } catch (err) {
      setSubmitError(
        err.response?.data?.message || "Failed to save post. Please retry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (initialLoading) {
    return (
      <PageContainer className="post-editor">
        <div className="state-panel">
          <div
            className="skeleton-bar"
            style={{ width: "200px", height: "18px" }}
          />
          <div
            className="skeleton-bar"
            style={{ width: "280px", height: "14px" }}
          />
        </div>
      </PageContainer>
    );
  }

  if (loadError) {
    return (
      <PageContainer className="post-editor">
        <div className="state-panel">
          <h1 className="state-panel__title">{loadError}</h1>
          <div className="state-panel__actions">
            <Link to="/admin" className="btn btn--secondary">
              Back to dashboard
            </Link>
          </div>
        </div>
      </PageContainer>
    );
  }

  const submitLabel = isEdit
    ? submitting
      ? "Saving..."
      : "Save Changes"
    : submitting
    ? status === "published"
      ? "Publishing..."
      : "Saving..."
    : status === "published"
    ? "Publish Post"
    : "Save Draft";

  return (
    <PageContainer className="post-editor">
      <div className="post-editor__header">
        <div>
          <Link to="/admin" className="post-editor__back">
            &larr; Back to dashboard
          </Link>
          <h1 className="post-editor__page-title">
            {isEdit ? "Edit Article" : "New Article"}
          </h1>
        </div>
      </div>

      {submitError && (
        <div className="alert alert--error post-editor__alert" role="alert">
          <span>{submitError}</span>
        </div>
      )}

      <form className="post-editor__grid" onSubmit={handleSubmit} noValidate>
        <div className="post-editor__main">
          <div className="post-editor__field">
            <label htmlFor="post-title" className="post-editor__label">
              Title
            </label>
            <input
              id="post-title"
              type="text"
              className="post-editor__title-input"
              placeholder="Mastering Dual-Token JWT Authentication"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="post-editor__slug-bar" aria-live="polite">
            <span className="post-editor__slug-prefix">slug:</span>
            <span className="post-editor__slug-value">
              {slugPreview || "your-article-slug"}
            </span>
          </div>

          <div className="post-editor__field">
            <div className="post-editor__label-row">
              <label htmlFor="post-summary" className="post-editor__label">
                Summary
              </label>
              <span className="post-editor__counter">
                {summary.length} / {SUMMARY_MAX_LENGTH}
              </span>
            </div>
            <textarea
              id="post-summary"
              rows={3}
              maxLength={SUMMARY_MAX_LENGTH}
              className="post-editor__textarea"
              placeholder="Concise one-to-two sentence overview shown in the feed."
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="post-editor__field">
            <label htmlFor="post-body" className="post-editor__label">
              Body
            </label>
            <textarea
              id="post-body"
              className="post-editor__textarea post-editor__textarea--body"
              placeholder="Write your technical article..."
              value={body}
              onChange={(event) => setBody(event.target.value)}
              disabled={submitting}
            />
          </div>
        </div>

        <aside className="post-editor__sidebar">
          <div className="post-editor__field">
            <label htmlFor="post-category" className="post-editor__label">
              Category
            </label>
            <input
              id="post-category"
              type="text"
              className="post-editor__input"
              placeholder="backend"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              disabled={submitting}
            />
            <div className="post-editor__presets">
              {CATEGORY_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`post-editor__preset-chip${
                    category.toLowerCase() === preset
                      ? " post-editor__preset-chip--active"
                      : ""
                  }`}
                  onClick={() => setCategory(preset)}
                  disabled={submitting}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="post-editor__field">
            <label htmlFor="post-tags" className="post-editor__label">
              Tags
            </label>
            <input
              id="post-tags"
              type="text"
              className="post-editor__input"
              placeholder="Press Enter or comma to add"
              value={tagInput}
              onChange={(event) => setTagInput(event.target.value)}
              onKeyDown={handleTagKeyDown}
              onBlur={() => addTag(tagInput.replace(/,/g, ""))}
              disabled={submitting}
            />
            {tags.length > 0 && (
              <div className="post-editor__tags-list">
                {tags.map((tag) => (
                  <span key={tag} className="post-editor__tag-chip">
                    #{tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      aria-label={`Remove tag ${tag}`}
                      disabled={submitting}
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="post-editor__field">
            <span className="post-editor__label">Status</span>
            <div className="post-editor__segmented" role="group" aria-label="Post status">
              <button
                type="button"
                className={`post-editor__segment-btn${
                  status === "draft" ? " post-editor__segment-btn--active" : ""
                }`}
                onClick={() => setStatus("draft")}
                disabled={submitting}
              >
                Draft
              </button>
              <button
                type="button"
                className={`post-editor__segment-btn${
                  status === "published"
                    ? " post-editor__segment-btn--active"
                    : ""
                }`}
                onClick={() => setStatus("published")}
                disabled={submitting}
              >
                Published
              </button>
            </div>
          </div>

          <div className="post-editor__actions">
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitLabel}
            </button>
            <Link to="/admin" className="btn btn--secondary">
              Cancel
            </Link>
          </div>
        </aside>
      </form>
    </PageContainer>
  );
}

