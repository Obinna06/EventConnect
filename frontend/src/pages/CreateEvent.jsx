// frontend/src/pages/CreateEvent.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
<<<<<<< HEAD
import { BACKEND_URL } from "../config.js";              // NEW
=======
import { BACKEND_URL } from "../config.js";
>>>>>>> dev

export default function CreateEvent() {
  const navigate = useNavigate();

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  }, []);

  const [clubs, setClubs] = useState([]);
  const [form, setForm] = useState({
    eventName: "",
    date: "",
    startTime: "",
    endTime: "",
    location: "",
    description: "",
    clubId: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isSuperAdmin = !!user?.isSuperAdmin;            // NEW
  const isClubAdmin = !!user?.isAdmin;                  // NEW
  const isAdminLike = isSuperAdmin || isClubAdmin;      // NEW

  // Fetch clubs:
  // - superAdmin: all clubs
  // - club admin: only clubs in adminOf[]
  useEffect(() => {
    if (!isAdminLike) return;                           // NEW

    (async () => {
      try {
<<<<<<< HEAD
        const res = await fetch(`${BACKEND_URL}/api/search/clubs`);   // CHANGED URL
=======
        const res = await fetch(`${BACKEND_URL}/api/search/clubs`);
>>>>>>> dev
        if (!res.ok) throw new Error("Failed to fetch clubs");
        const data = await res.json();

        const allClubs = data.data || data;
        if (!Array.isArray(allClubs)) {
          setClubs([]);
          return;
        }

        if (isSuperAdmin) {                             // NEW
          setClubs(allClubs);
          return;
        }

        if (!Array.isArray(user?.adminOf) || !isClubAdmin) {
          setClubs([]);
          return;
        }

        const adminIdSet = new Set(user.adminOf.map((id) => id.toString()));
        const filtered = allClubs.filter((club) =>
          adminIdSet.has(club._id.toString())
        );
        setClubs(filtered);
      } catch (err) {
        console.error("Error fetching clubs:", err);
        setError("Could not load your admin clubs.");
      }
    })();
  }, [user, isAdminLike, isSuperAdmin, isClubAdmin]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("You must be logged in.");
        setLoading(false);
        return;
      }

<<<<<<< HEAD
      const res = await fetch(`${BACKEND_URL}/api/data`, { // CHANGED URL
=======
      const res = await fetch(`${BACKEND_URL}/api/data`, {
>>>>>>> dev
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        console.error("Create event error:", data);
        setError(data.message || data.error || "Failed to create event.");
        setLoading(false);
        return;
      }

      alert("Event created successfully!");
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Network error while creating event.");
    } finally {
      setLoading(false);
    }
  };

  if (!isAdminLike) {                                   // CHANGED: super or club admin
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="flex items-center justify-center pt-24">
          <p>You must be an admin to create events.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="max-w-3xl mx-auto pt-24 pb-12 px-4">
        <h1 className="text-2xl font-semibold mb-4">Create New Event</h1>

        {error && (
          <div className="mb-4 text-sm text-red-600 border border-red-300 rounded-md px-3 py-2">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-card border border-border rounded-lg p-4 space-y-4"
        >
          <div>
            <label className="block text-sm font-medium mb-1">
              Event Name
            </label>
            <input
              name="eventName"
              value={form.eventName}
              onChange={handleChange}
              required
              className="w-full border rounded-md px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Date</label>
              <input
                name="date"
                value={form.date}
                onChange={handleChange}
                placeholder="MM/DD/YYYY"
                className="w-full border rounded-md px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Start Time
              </label>
              <input
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                placeholder="HH:MM:SS"
                className="w-full border rounded-md px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                End Time
              </label>
              <input
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                placeholder="HH:MM:SS"
                className="w-full border rounded-md px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Location</label>
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              className="w-full border rounded-md px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              className="w-full border rounded-md px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Club (you admin)
            </label>
            <select
              name="clubId"
              value={form.clubId}
              onChange={handleChange}
              required
              className="w-full border rounded-md px-3 py-2"
            >
              <option value="">Select a club</option>
              {clubs.map((club) => (
                <option key={club._id} value={club._id}>
                  {club.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-70"
            >
              {loading ? "Creating..." : "Create Event"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="px-4 py-2 rounded-md border text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
