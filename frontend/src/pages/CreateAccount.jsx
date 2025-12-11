import { useState } from "react";
import { Link } from "react-router-dom";
import "./Login.css";

const BACKEND_URL = import.meta.env.VITE_API_URL;

export default function CreateAccount() {
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agree, setAgree] = useState(false);

  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [loading, setLoading] = useState(false);

  function validate() {
    if (!first.trim() || !last.trim()) return "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email.";
    if (password.length < 8) return "Password must be at least 8 characters.";
    if (password !== confirm) return "Passwords do not match.";
    if (!agree) return "Please accept the terms to continue.";
    return "";
  }

  //Block of code to have a false sumbmission because DB wasn't connected 
  /*ync function handleSubmit(e) {
     e.preventDefault();
     setError(""); setOk("");
 
     const v = validate();
     if (v) { setError(v); return; }
 
     setLoading(true);
     // placeholder "success" for now
     await new Promise(r => setTimeout(r, 600));
     setLoading(false);
     setOk("Account created! You can now log in.");
     setFirst(""); setLast(""); setEmail(""); setPassword(""); setConfirm(""); setAgree(false);
   }*/

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setOk("");

    const v = validate();
    if (v) { setError(v); return; }

    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ first, last, email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Sign up failed.");
        return;
      }

      setOk("Account created! You can now log in.");
      setFirst(""); setLast(""); setEmail(""); setPassword(""); setConfirm(""); setAgree(false);
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }


  return (
    <div className="campus-page">
      <div className="campus-card">
        <h1 className="title">Create account</h1>
        <p className="muted">Join Campus Connect with your college email.</p>

        {error && <div className="alert">{error}</div>}
        {ok && (
          <div className="alert" style={{ borderColor: "#16a34a40", background: "#16a34a24", color: "#14532d" }}>
            {ok}
          </div>
        )}

        <form className="form" onSubmit={handleSubmit}>
          <div className="grid-2">
            <label className="field">
              <span className="label">First name</span>
              <input className="input" placeholder="First name" value={first} onChange={e => setFirst(e.target.value)} />
            </label>

            <label className="field">
              <span className="label">Last name</span>
              <input className="input" placeholder="Last name" value={last} onChange={e => setLast(e.target.value)} />
            </label>
          </div>

          <label className="field">
            <span className="label">College email</span>
            <input className="input" type="email" placeholder="name@college.ie"
              value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
          </label>

          <label className="field">
            <span className="label">Password</span>
            <input className="input" type="password" placeholder="Create a password"
              value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" />
          </label>

          <label className="field">
            <span className="label">Confirm password</span>
            <input className="input" type="password" placeholder="Re-enter password"
              value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="new-password" />
          </label>

          <div className="meta-row">
            <label className="meta-left">
              <input className="checkbox" type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} />
              <span>I agree to the terms</span>
            </label>
            <a className="link" href="/privacy">Privacy</a>
          </div>

          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>

        <p className="fineprint">
          Already have an account? <Link className="link" to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
