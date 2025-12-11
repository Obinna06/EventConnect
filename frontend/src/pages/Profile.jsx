import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

export default function Profile() {
  const navigate = useNavigate();

  const THEME_KEY = "profileTheme";
  const TOKEN_KEY = "token";
  const ME_ENDPOINT = "http://localhost:5000/api/users/me";

  const ENABLE_MEMBERSHIPS_UI = true;
  const SOCIETIES_ENDPOINT = "http://localhost:5000/api/societies";
  const ROLE_OPTIONS = ["Member", "Secretary", "Treasurer", "Chairperson", "Vice Chair"];

  // ✅ Year options (radio buttons when editing)
  const YEAR_OPTIONS = ["1st", "2nd", "3rd", "4th", "5th+"];

  const [isDark, setIsDark] = useState(
    () => localStorage.getItem(THEME_KEY) === "dark"
  );

  useEffect(() => {
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  }, [isDark]);

  // user is normalized: memberships => { societyId, societyName, role }
  const [user, setUser] = useState(null);
  const [draft, setDraft] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [membershipDraft, setMembershipDraft] = useState([]);
  const [societyOptions, setSocietyOptions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const normalizeMembership = (m) => {
    const societyId =
      typeof m?.society === "string" ? m.society : m?.society?._id || "";
    const societyName =
      typeof m?.society === "object" && m?.society?.name ? m.society.name : "";
    return { societyId, societyName, role: m?.role || "Member" };
  };

  const normalizeUser = (data) => {
    const normalizedMemberships =
      ENABLE_MEMBERSHIPS_UI && Array.isArray(data?.memberships)
        ? data.memberships.map(normalizeMembership)
        : [];

    return {
      name: data?.name ?? "",
      email: data?.email ?? "",
      studentId: data?.studentId ?? "",
      course: data?.course ?? "",
      year: data?.year ?? "",
      memberships: normalizedMemberships,
    };
  };

  const getSocietyName = (societyId, fallbackName) => {
    const found = societyOptions.find((s) => s._id === societyId);
    return found?.name || fallbackName || "-";
  };

  // Load societies for dropdown
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(SOCIETIES_ENDPOINT);
        const data = await res.json().catch(() => []);
        if (res.ok && Array.isArray(data)) setSocietyOptions(data);
        else setSocietyOptions([]);
      } catch {
        setSocietyOptions([]);
      }
    })();
  }, []);

  // Load profile
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setError("No token found. Please log in again.");
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);

        const res = await fetch(ME_ENDPOINT, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data.error || `Failed to load profile (HTTP ${res.status})`);
          setUser(null);
          setDraft(null);
          setMembershipDraft([]);
          return;
        }

        const normalized = normalizeUser(data);
        setUser(normalized);

        setDraft({
          name: normalized.name,
          studentId: normalized.studentId,
          course: normalized.course,
          year: normalized.year,
        });

        setMembershipDraft(normalized.memberships);
        setError("");
      } catch {
        setError("Network error while loading profile. Is the backend running?");
      } finally {
        setLoading(false);
      }
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    navigate("/login");
  }

  const setField = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));

  const startEdit = () => {
    setIsEditing(true);
    setError("");

    setDraft({
      name: user?.name ?? "",
      studentId: user?.studentId ?? "",
      course: user?.course ?? "",
      year: user?.year ?? "",
    });

    if (ENABLE_MEMBERSHIPS_UI) {
      setMembershipDraft(Array.isArray(user?.memberships) ? user.memberships : []);
    }
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setError("");

    setDraft({
      name: user?.name ?? "",
      studentId: user?.studentId ?? "",
      course: user?.course ?? "",
      year: user?.year ?? "",
    });

    if (ENABLE_MEMBERSHIPS_UI) {
      setMembershipDraft(Array.isArray(user?.memberships) ? user.memberships : []);
    } else {
      setMembershipDraft([]);
    }
  };

  const addMembership = () => {
    setMembershipDraft((prev) => [
      ...(prev || []),
      { societyId: "", societyName: "", role: "Member" },
    ]);
  };

  const removeMembership = (index) => {
    setMembershipDraft((prev) => (prev || []).filter((_, i) => i !== index));
  };

  const setMembership = (index, key, value) => {
    setMembershipDraft((prev) => {
      const next = [...(prev || [])];
      const current = next[index] || { societyId: "", societyName: "", role: "Member" };
      const updated = { ...current, [key]: value };

      // If societyId changes, also store the name (fallback if options not loaded later)
      if (key === "societyId") {
        const found = societyOptions.find((s) => s._id === value);
        updated.societyName = found?.name || "";
      }

      next[index] = updated;
      return next;
    });
  };

  const saveEdit = async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setError("No token found. Please log in again.");
      return;
    }

    try {
      const body = { ...draft };

      if (ENABLE_MEMBERSHIPS_UI) {
        body.memberships = (membershipDraft || [])
          .filter((m) => m.societyId)
          .map((m) => ({
            society: m.societyId,
            role: m.role || "Member",
          }));
      }

      const res = await fetch(ME_ENDPOINT, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || `Update failed (HTTP ${res.status})`);
        return;
      }

      const normalized = normalizeUser(data);
      setUser(normalized);
      setMembershipDraft(normalized.memberships);

      setIsEditing(false);
      setError("");
    } catch {
      setError("Network error while saving. Is the backend running?");
    }
  };

  const display = isEditing ? { ...user, ...draft, memberships: membershipDraft } : user;

  const membershipsForDisplay = ENABLE_MEMBERSHIPS_UI ? display?.memberships || [] : [];

  return (
    <div className={`campus-page ${isDark ? "theme-dark" : "theme-light"}`}>
      <div className="campus-card profile-card">
        {loading && <p className="muted">Loading profile...</p>}
        {!loading && error && (
          <p className="muted" style={{ marginBottom: "1rem" }}>
            {error}
          </p>
        )}

        <div className="profile-header">
          <div className="profile-avatar">{initials || "U"}</div>
          <div className="profile-main">
            <h1 className="title">{display?.name || "User"}</h1>
            <p className="muted">{display?.email || "-"}</p>
            <p className="muted">
              {(display?.course || "-")} • {(display?.year || "-")}
            </p>
          </div>
        </div>

        {/* ✅ ONE edit button (only when not editing) */}
        {!isEditing && (
          <button className="btn btn--neutral" type="button" onClick={startEdit}>
            Edit profile
          </button>
        )}

        <section className="profile-panels">
          {/* DETAILS */}
          <div className="profile-panel">
            <div className="profile-panel-title">Details</div>

            <div className="profile-panel-body">
              {/* Name */}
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
                    display?.name || "-"
                  )}
                </span>
              </div>

              {/* Student ID */}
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
                    display?.studentId || "-"
                  )}
                </span>
              </div>

              {/* Course */}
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
                    display?.course || "-"
                  )}
                </span>
              </div>

              {/* Year (radio buttons when editing) */}
              <div className="profile-kv">
                <span className="profile-k">Year :</span>
                <span className="profile-v">
                  {isEditing ? (
                    <div className="year-radios">
                      {YEAR_OPTIONS.map((y) => (
                        <label className="year-radio" key={y}>
                          <input
                            type="radio"
                            name="year"
                            value={y}
                            checked={(draft?.year ?? "") === y}
                            onChange={(e) => setField("year", e.target.value)}
                          />
                          <span>{y}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    display?.year || "-"
                  )}
                </span>
              </div>

              {/* Email */}
              <div className="profile-kv">
                <span className="profile-k">Email :</span>
                <span className="profile-v">{display?.email || "-"}</span>
              </div>
            </div>
          </div>

          {/* CLUBS / SOCS */}
          <div className="profile-panel">
            <div className="profile-panel-title">Clubs / Socs</div>

            <div className="profile-panel-body">
              {!ENABLE_MEMBERSHIPS_UI ? (
                <div className="profile-kv">
                  <span className="profile-k">Memberships :</span>
                  <span className="profile-v">-</span>
                </div>
              ) : !isEditing ? (
                membershipsForDisplay.length === 0 ? (
                  <p className="muted" style={{ textAlign: "left", margin: 0 }}>
                    No memberships yet.
                  </p>
                ) : (
                  <ul className="membership-list">
                    {membershipsForDisplay.map((m, idx) => {
                      const name = getSocietyName(m.societyId, m.societyName);
                      const role = m.role || "Member";
                      return (
                        <li key={idx} className="membership-item">
                          <span className="membership-name">{name}</span>
                          <span className="membership-sep">—</span>
                          <span className="membership-role">{role}</span>
                        </li>
                      );
                    })}
                  </ul>
                )
              ) : (
                <>
                  {(membershipDraft || []).map((m, idx) => (
                    <div
                      className="profile-kv"
                      key={idx}
                      style={{ gap: "0.6rem", alignItems: "center" }}
                    >
                      <span className="profile-k">Society :</span>
                      <span
                        className="profile-v"
                        style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}
                      >
                        <select
                          className="input"
                          value={m.societyId}
                          onChange={(e) => setMembership(idx, "societyId", e.target.value)}
                        >
                          <option value="">Select a society</option>
                          {societyOptions.map((s) => (
                            <option key={s._id} value={s._id}>
                              {s.name}
                            </option>
                          ))}
                        </select>

                        <select
                          className="input"
                          value={m.role || "Member"}
                          onChange={(e) => setMembership(idx, "role", e.target.value)}
                        >
                          {ROLE_OPTIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          className="btn btn--small"
                          onClick={() => removeMembership(idx)}
                        >
                          Remove
                        </button>
                      </span>
                    </div>
                  ))}

                  <button
                    type="button"
                    className="btn btn--small btn--neutral"
                    onClick={addMembership}
                    style={{ marginTop: "0.6rem" }}
                  >
                    Add society
                  </button>
                </>
              )}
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

        {/* ✅ Bottom actions: Save/Cancel only when editing; Logout only when not editing */}
        <div className="profile-actions">
          {isEditing ? (
            <div className="profile-actions-row">
              <button className="btn btn--neutral" type="button" onClick={saveEdit}>
                Save changes
              </button>
              <button className="btn btn--ghost" type="button" onClick={cancelEdit}>
                Cancel
              </button>
            </div>
          ) : (
            <button className="btn btn--ghost" type="button" onClick={handleLogout}>
              Log out
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
