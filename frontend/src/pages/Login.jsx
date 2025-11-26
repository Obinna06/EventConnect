import { useState } from "react";
import { Link, useNavigate } from "react-router-dom"; // this is my link for the sign up page 
import "./Login.css";

import { BACKEND_URL } from "../config.js";

export default function Login() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [welcome, setWelcome]   = useState(false);

  const navigate = useNavigate(); // how we move around in react router dom

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || `Login failed (HTTP ${res.status})`);
        return;
      }

      /* The jwt token stuff */
      localStorage.setItem("token", data.token); 
      localStorage.setItem("user", JSON.stringify(data.user));
      // if we sucefully sign in, we get this token
      // the token is put in local storage, 
      // so we can use it to authenticate other requests to the backend


      navigate('/dashboard'); // puts us back onto dashboard after login
      
      setWelcome(true); // show welcome screen and stay on this page
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Welcome screen after successful login
  if (welcome) {
    return (
      <div className="campus-page">
        <div className="campus-card">
          <h1 className="title">Welcome back!</h1>
          <p className="muted">Signed in as <strong>{email}</strong></p>
          <button className="btn btn--neutral" onClick={() => setWelcome(false)}>
            Back
          </button>
        </div>
      </div>
    );
  }

  // Default login form
  return (
    <div className="campus-page">
      <div className="campus-card">
        <h1 className="title">Campus Connect</h1>
        <p className="muted">Enter your student credentials to access your account.</p>

        {error && <div className="alert">{error}</div>}

        <form className="form" onSubmit={handleLogin}>
          <label className="field">
            <span className="label">Email</span>
            <input
              className="input"
              type="email"
              placeholder="name@college.ie"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span className="label">Password</span>
            <input
              className="input"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Log in"}
          </button>
        </form>

        <p className="fineprint">
          Don’t have an account? <Link className="link" to="/signup">Sign up</Link>
        </p>

        <button
          onClick={() => { window.location.href = `${BACKEND_URL}/api/auth/google`; }}
          className="btn-google"
        >
          Sign in with Google
        </button>
      </div>
    </div>
  );
}
