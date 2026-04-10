import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../lib/api";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setFieldErrors({});

    const nextFieldErrors: Record<string, string> = {};
    if (!values.name.trim()) nextFieldErrors.name = "Name is required";
    if (!values.email.trim()) nextFieldErrors.email = "Email is required";
    if (!values.password.trim()) nextFieldErrors.password = "Password is required";
    else if (values.password.length < 6) nextFieldErrors.password = "Use at least 6 characters";
    if (Object.keys(nextFieldErrors).length) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    try {
      setIsSubmitting(true);
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      navigate("/projects", { replace: true });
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
        <p className="eyebrow">Frontend submission</p>
        <h1>Create a workspace and start organizing projects in minutes.</h1>
        <p>
          The mock API is intentionally realistic enough to demo auth, projects, task filtering,
          optimistic status changes, and failure handling without requiring a separate backend repo.
        </p>
      </section>

      <section className="auth-card">
        <div>
          <p className="eyebrow">Create account</p>
          <h2>Register for TaskFlow</h2>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field">
            <span>Name</span>
            <input
              value={values.name}
              onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
              placeholder="Jane Doe"
            />
            {fieldErrors.name ? <small className="field-error">{fieldErrors.name}</small> : null}
          </label>

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={values.email}
              onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))}
              placeholder="jane@example.com"
            />
            {fieldErrors.email ? <small className="field-error">{fieldErrors.email}</small> : null}
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={values.password}
              onChange={(event) => setValues((current) => ({ ...current, password: event.target.value }))}
              placeholder="secret123"
            />
            {fieldErrors.password ? <small className="field-error">{fieldErrors.password}</small> : null}
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button className="primary-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="helper-text">
          Already registered? <Link to="/login">Go to login</Link>
        </p>
      </section>
    </div>
  );
}

