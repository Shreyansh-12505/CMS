import { Link } from "react-router-dom";
import { formatDate } from "../../utils/format";
import "./PostRow.scss";

export default function PostRow({ post }) {
  return (
    <Link to={`/post/${post.slug}`} className="post-row">
      <div className="post-row__meta">
        <span className="post-row__category">
          {post.category || "uncategorized"}
        </span>
        <span className="post-row__date">{formatDate(post.createdAt)}</span>
      </div>

      <h2 className="post-row__title">{post.title}</h2>
      <p className="post-row__summary">{post.summary}</p>

      {Array.isArray(post.tags) && post.tags.length > 0 && (
        <div className="post-row__tags">
          {post.tags.map((tag) => (
            <span key={tag} className="post-row__tag">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}

