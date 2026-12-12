import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import PageContainer from "../layout/PageContainer";

export default function ProtectedRoute({
  children,
  requireAdmin = false,
  guestOnly = false,
}) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <PageContainer>
        <div className="state-panel">
          <div
            className="skeleton-bar"
            style={{ width: "180px", height: "16px" }}
          />
          <div
            className="skeleton-bar"
            style={{ width: "260px", height: "14px" }}
          />
        </div>
      </PageContainer>
    );
  }

  if (guestOnly) {
    if (isAuthenticated) {
      return <Navigate to={isAdmin ? "/admin" : "/"} replace />;
    }
    return children;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

