import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { useNavigate } from "react-router";
import { login, register } from "../../services/authService";

import "./Auth.css";

function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isRegistering && password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    try {
      setIsLoading(true);

      if (isRegistering) {
        await register({
          email,
          password,
          confirmPassword,
        });
      } else {
        await login({
          email,
          password,
        });
      }

      navigate("/");
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }

    console.log({ email, password });

    // Здесь подключим Login / Register через Backend
  };

  const toggleAuthMode = () => {
    setIsRegistering((prevState) => !prevState);
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-logo">
          <span className="auth-logo-icon">N</span>
          <span>
            News<span className="auth-logo-accent">Portal</span>
          </span>
        </Link>

        <div className="auth-heading">
          <h1>{isRegistering ? "Create account" : "Welcome back"}</h1>
          <p>
            {isRegistering
              ? "Create an account to join our news community."
              : "Sign in to continue reading the latest news."}
          </p>
        </div>

        <div className="auth-register">
          <p>
            {isRegistering
              ? "Already have an account?"
              : "Don't have an account?"}
          </p>

          <button
            type="button"
            onClick={toggleAuthMode}
            className="auth-register-button"
          >
            {isRegistering ? "Sign in" : "Register"}
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>

            <div className="auth-password-wrapper">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={
                  isRegistering ? "new-password" : "current-password"
                }
                required
              />

              <button
                type="button"
                className="auth-show-password"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {isRegistering && (
            <div className="auth-field">
              <label htmlFor="confirm-password">Confirm password</label>

              <div className="auth-password-wrapper">
                <input
                  id="confirm-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password again"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>
          )}

          <button type="submit" className="auth-submit" disabled={isLoading}>
            {isLoading
              ? "Please wait..."
              : isRegistering
                ? "Create account"
                : "Sign in"}
          </button>
        </form>
      </div>

      {error && <div className="auth-error">{error}</div>}

      <p className="auth-copyright">© 2026 NewsPortal. All rights reserved.</p>
    </main>
  );
}

export default Auth;
