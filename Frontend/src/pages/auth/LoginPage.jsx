import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./AuthPage.scss";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const registeredMessage = location.state?.registered
    ? "Account created. Sign in to continue."
    : "";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!identifier.trim() || !password) {
      setError("Please enter your username or email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({
        identifier: identifier.trim(),
        password,
      });

      if (user?.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        const redirectTo = location.state?.from?.pathname || "/";
        navigate(redirectTo === "/admin" ? "/" : redirectTo, { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to sign in. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-page__card">
        <div className="auth-page__header">
          <h1 className="auth-page__title">Sign in</h1>
          <p className="auth-page__subtitle">
            Access your editorial account and workspace.
          </p>
        </div>

        {registeredMessage && !error && (
          <div className="alert alert--success" role="status">
            <span>{registeredMessage}</span>
          </div>
        )}

        {error && (
          <div className="alert alert--error" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form className="auth-page__form" onSubmit={handleSubmit} noValidate>
          <div className="auth-page__field">
            <label htmlFor="login-identifier" className="auth-page__label">
              Username or email
            </label>
            <input
              id="login-identifier"
              type="text"
              className="auth-page__input"
              placeholder="you@domain.com or username"
              autoComplete="username"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="auth-page__field">
            <label htmlFor="login-password" className="auth-page__label">
              Password
            </label>
            <div className="auth-page__input-wrap">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                className="auth-page__input auth-page__input--password"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={submitting}
              />
              <button
                type="button"
                className="auth-page__toggle-password"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn--primary auth-page__submit"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="auth-page__footer">
          Need an account? <Link to="/register">Register</Link>
        </div>
      </div>
    </main>
  );
}

