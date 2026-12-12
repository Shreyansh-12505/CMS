import { Link } from "react-router-dom";
import PageContainer from "../../components/layout/PageContainer";

export default function NotFoundPage() {
  return (
    <PageContainer>
      <div className="state-panel">
        <span className="mono-meta" style={{ color: "var(--text-muted)" }}>
          404
        </span>
        <h1 className="state-panel__title">Page not found</h1>
        <p className="state-panel__message">
          The page you requested does not exist.
        </p>
        <div className="state-panel__actions">
          <Link to="/" className="btn btn--secondary">
            Back to articles
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}

