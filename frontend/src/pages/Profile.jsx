//features of the profile page are: 
//Edit: this allows the user to change their information that is saved under their account
//Logout: self explanatory
//Light & Dark Mode: can switch between


// src/pages/Profile.jsx
import { useEffect, useMemo, useState } from "react";
import "./Login.css";

export default function Profile() {
  const MOCK_USER = {
    name: "Mia Quirke",
    email: "mia.quirke@college.ie",
    studentId: "12345678",
    course: "BSc Computer Science",
    year: "3rd Year",
    societies: [
      { id: 1, name: "Computer Science Society", role: "Member" },
      { id: 2, name: "Musical Society", role: "Treasurer" },
      { id: 3, name: "Dance Society", role: "Member" },
    ],
  };

  const [isDark, setIsDark] = useState(
    () => localStorage.getItem("profileTheme") === "dark"
  );

  useEffect(() => {
    localStorage.setItem("profileTheme", isDark ? "dark" : "light");
  }, [isDark]);

  const [user, setUser] = useState(null);
  const [draft, setDraft] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // this is for jwt token 
  const TOKEN_KEY = "token";
  const ME_ENDPOINT = "http://localhost:5000/api/users/me";

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      setError(`No token found in localStorage under key "${TOKEN_KEY}".`);
      setUser(MOCK_USER);
      setDraft(MOCK_USER);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const res = await fetch(ME_ENDPOINT, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          setError("Unauthorized (401). Token or endpoint may be incorrect.");
          setUser(MOCK_USER);
          setDraft(MOCK_USER);
          setLoading(false);
          return;
        }

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = await res.json();

        const normalized = {
          name: data.name ?? data.fullName ?? MOCK_USER.name,
          email: data.email ?? MOCK_USER.email,
          studentId: data.studentId ?? data.studentID ?? MOCK_USER.studentId,
          course: data.course ?? MOCK_USER.course,
          year: data.year ?? MOCK_USER.year,
          societies: data.societies ?? MOCK_USER.societies,
        };

        setUser(normalized);
        setDraft(normalized);
        setError("");
      } catch (e) {
        console.error("Profile fetch failed:", e);
        setError("Profile fetch failed. Check endpoint, CORS, and auth.");
        setUser(MOCK_USER);
        setDraft(MOCK_USER);
      } finally {
        setLoading(false);
      }
    })();
    
  }, []);

  const initials = useMemo(() => {
    const name = (user?.name || "").trim();
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  }, [user]);

  const societies = Array.isArray(user?.societies) ? user.societies : [];

  const startEdit = () => {
    setDraft(user);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setDraft(user);
    setIsEditing(false);
  };

  const saveEdit = async () => {
    // For now: update UI only.
    // Later you can POST/PUT to backend and then setUser(response).
    setUser(draft);
    setIsEditing(false);
  };

  const setField = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const display = isEditing ? draft : user;

  return (
    <div className={`campus-page ${isDark ? "theme-dark" : "theme-light"}`}>
      <div className="campus-card profile-card">
        {loading ? (
          <p className="muted">Loading profile...</p>
        ) : error ? (
          <p className="muted" style={{ marginBottom: "1rem" }}>
            {error}
          </p>
        ) : null}

        <div className="profile-header">
          <div className="profile-avatar">{initials || "U"}</div>

          <div className="profile-main">
            <h1 className="title">{display?.name ?? "User"}</h1>
            <p className="muted">{display?.email ?? "-"}</p>
            <p className="muted">
              {(display?.course ?? "-")} • {(display?.year ?? "-")}
            </p>
          </div>
        </div>

        <section className="profile-panels">
          <div className="profile-panel">
            <div className="profile-panel-title">Details</div>

            <div className="profile-panel-body">
              <div className="profile-kv">
                <span className="profile-k">Name :</span>
                <span className="profile-v">
                  {isEditing ? (
                    <input
                      className="input"
                      value={draft?.name ?? ""}
                      onChange={(e) => setField("name", e.target.value)}
                    />
                  ) : (
                    display?.name ?? "-"
                  )}
                </span>
              </div>

              <div className="profile-kv">
                <span className="profile-k">Email :</span>
                <span className="profile-v">
                  {isEditing ? (
                    <input
                      className="input"
                      value={draft?.email ?? ""}
                      onChange={(e) => setField("email", e.target.value)}
                    />
                  ) : (
                    display?.email ?? "-"
                  )}
                </span>
              </div>

              <div className="profile-kv">
                <span className="profile-k">Student ID :</span>
                <span className="profile-v">
                  {isEditing ? (
                    <input
                      className="input"
                      value={draft?.studentId ?? ""}
                      onChange={(e) => setField("studentId", e.target.value)}
                    />
                  ) : (
                    display?.studentId ?? "-"
                  )}
                </span>
              </div>

              <div className="profile-kv">
                <span className="profile-k">Course :</span>
                <span className="profile-v">
                  {isEditing ? (
                    <input
                      className="input"
                      value={draft?.course ?? ""}
                      onChange={(e) => setField("course", e.target.value)}
                    />
                  ) : (
                    display?.course ?? "-"
                  )}
                </span>
              </div>

              <div className="profile-kv">
                <span className="profile-k">Year :</span>
                <span className="profile-v">
                  {isEditing ? (
                    <input
                      className="input"
                      value={draft?.year ?? ""}
                      onChange={(e) => setField("year", e.target.value)}
                    />
                  ) : (
                    display?.year ?? "-"
                  )}
                </span>
              </div>

              {!isEditing ? (
                <button
                  className="btn btn--small btn--neutral profile-panel-edit"
                  type="button"
                  onClick={startEdit}
                  disabled={!user}
                >
                  Edit
                </button>
              ) : (
                <>
                  <button
                    className="btn btn--small btn--neutral profile-panel-edit"
                    type="button"
                    onClick={saveEdit}
                  >
                    Save
                  </button>

                  <button
                    className="btn btn--small profile-panel-edit"
                    type="button"
                    onClick={cancelEdit}
                    style={{ marginTop: "0.6rem" }}
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="profile-panel">
            <div className="profile-panel-title">Clubs / Socs</div>

            <div className="profile-panel-body">
              <div className="profile-kv">
                <span className="profile-k">Joined :</span>
                <span className="profile-v">
                  {societies.length
                    ? societies
                        .map((s) => (typeof s === "string" ? s : s.name))
                        .filter(Boolean)
                        .join(", ")
                    : "-"}
                </span>
              </div>

              <div className="profile-kv">
                <span className="profile-k">Role :</span>
                <span className="profile-v">
                  {societies.length
                    ? societies
                        .map((s) => (typeof s === "string" ? "" : s.role))
                        .filter(Boolean)
                        .join(" / ")
                    : "-"}
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="theme-toggle-row">
          <span className="theme-toggle-text">Dark Mode</span>
          <button
            type="button"
            className={`theme-switch ${isDark ? "on" : ""}`}
            role="switch"
            aria-checked={isDark}
            onClick={() => setIsDark((p) => !p)}
          >
            <span className="theme-thumb" />
          </button>
        </div>

        <div className="profile-actions">
          <button className="btn btn--ghost" disabled>
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}
