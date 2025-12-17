import { useState } from "react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await fetch("http://localhost:5000/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const data = await res.json();
      setMessage(data.message || "Request complete.");
    } catch (err) {
      console.error(err);
      setMessage("An error occurred.");
    }
  };

  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        color: "#000000",
        minHeight: "100vh",
        padding: "40px",
      }}
    >
      <h2>Forgot Password</h2>
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          maxWidth: 400,
        }}
      >
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          required
          onChange={(e) => setEmail(e.target.value)}
          style={{
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #888",
            backgroundColor: "#fff",
            color: "#000",
            outline: "none",
          }}
        />
        <button
          type="submit"
          style={{
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #555",
            backgroundColor: "#f4f4f4",
            cursor: "pointer",
          }}
          onMouseOver={(e) => (e.target.style.backgroundColor = "#e0e0e0")}
          onMouseOut={(e) => (e.target.style.backgroundColor = "#f4f4f4")}
        >
          Send Reset Link
        </button>
      </form>
      {message && (
        <p style={{ marginTop: "20px", color: "#444" }}>{message}</p>
      )}
    </div>
  );
}
