import React, { useEffect, useState } from "react";
import { BACKEND_URL } from "../config.js";

export default function ClubSelector({ value, onChange }) {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem("token");
        console.log('[ClubSelector] token present:', Boolean(token), 'tokenLen:', token ? token.length : 0);
        // adjust endpoint if your backend uses a different path
        const res = await fetch(`${BACKEND_URL}/api/clubs/admin`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          // if your backend uses HttpOnly cookie auth, uncomment credentials line:
          // credentials: 'include',
        });
        console.log('[ClubSelector] fetch status:', res.status);
        if (!res.ok) throw new Error(`Fetch failed (${res.status})`);
        const data = await res.json();
        console.log('[ClubSelector] response JSON:', data);
        if (!cancelled) setClubs(data.clubs ?? data);
      } catch (err) {
        console.error('[ClubSelector] fetch error:', err);
        if (!cancelled) setError(err.message || "Failed to load clubs");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => (cancelled = true);
  }, []);

  if (loading) return <p>Loading clubs…</p>;
  if (error) return <p style={{ color: "salmon" }}>Error loading clubs: {error}</p>;

  return (
    <div style={{ display: "grid", gap: 6 }}>
      <label style={{ fontWeight: 600, fontSize: 14 }}>Organising Club</label>
      <select
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #ddd" }}
      >
        <option value="">-- select a club --</option>
        {clubs.map((c) => (
          <option key={c._id || c.id} value={c._id || c.id}>
            {c.name || c.title || c.displayName || c.email}
          </option>
        ))}
      </select>
    </div>
  );
}