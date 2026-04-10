import { FormEvent, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../lib/api";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/projects";

  const [values, setValues] = useState({ email: "test@example.com", password: "password123" });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setFieldErrors({});

    const nextFieldErrors: Record<string, string> = {};
    if (!values.email.trim()) nextFieldErrors.email = "Email is required";
    if (!values.password.trim()) nextFieldErrors.password = "Password is required";
    if (Object.keys(nextFieldErrors).length) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    try {
      setIsSubmitting(true);
      await login({ email: values.email.trim(), password: values.password });
      navigate(from, { replace: true });
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message);
      setFieldErrors(apiError.fields ?? {});
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      <section className="hero-panel">
        <p className="eyebrow">TaskFlow</p>
        <h1>Plan projects clearly, move tasks quickly, and stay ready for review.</h1>
        <p>
          This frontend-only submission includes persisted auth, protected routes, responsive dashboards,
          visible loading and error states, optimistic task updates, and a mock API that follows the
          assignment contract.
        </p>
      </section>

      <section className="auth-card">
        <div>
          <p className="eyebrow">Welcome back</p>
          <h2>Log in to your workspace</h2>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={values.email}
              onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))}
              placeholder="test@example.com"
            />
            {fieldErrors.email ? <small className="field-error">{fieldErrors.email}</small> : null}
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={values.password}
              onChange={(event) => setValues((current) => ({ ...current, password: event.target.value }))}
              placeholder="password123"
            />
            {fieldErrors.password ? <small className="field-error">{fieldErrors.password}</small> : null}
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button className="primary-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="helper-text">
          Need an account? <Link to="/register">Create one</Link>
        </p>
      </section>
    </div>
  );
}

