// frontend/src/pages/EditEvent.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { BACKEND_URL } from "../config.js";

function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState({
    eventName: "",
    date: "",
    startTime: "",
    endTime: "",
    location: "",
    description: "",
  });

  const [loading, setLoading] = useState(true);

  // Fetch existing event details
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/data/${id}`);
        const data = await res.json();
        setEvent(data);
      } catch (err) {
        console.error("Error fetching event:", err);
        alert("Failed to load event details.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEvent((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${BACKEND_URL}/api/data/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(event),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const msg =
          body?.message || body?.error || "Failed to update event";
        throw new Error(msg);
      }

      alert("Event updated successfully!");
      navigate(`/event/${id}`); // go back to details page
    } catch (err) {
      console.error("Error updating event:", err);
      alert(`There was a problem updating the event: ${err.message}`);
    }
  };

  if (loading) {
    return (
      <div className="bg-background min-h-screen text-foreground">
        <Navbar />
        <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
          <p className="text-center text-sm text-muted-foreground">
            Loading event...
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen text-foreground">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <h1 className="text-3xl font-bold text-center mb-8">Edit Event</h1>

        <form
          onSubmit={handleSubmit}
          className="bg-card/80 rounded-lg shadow-lg p-6 space-y-4"
        >
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Event Name</label>
            <input
              name="eventName"
              value={event.eventName || ""}
              onChange={handleChange}
              required
              className="border rounded px-3 py-2 bg-background"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Date</label>
            <input
              name="date"
              value={event.date || ""}
              onChange={handleChange}
              placeholder="e.g., 2025-12-12"
              className="border rounded px-3 py-2 bg-background"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="text-sm font-medium mb-1">Start Time</label>
              <input
                name="startTime"
                value={event.startTime || ""}
                onChange={handleChange}
                placeholder="e.g., 20:00:00"
                className="border rounded px-3 py-2 bg-background"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium mb-1">End Time</label>
              <input
                name="endTime"
                value={event.endTime || ""}
                onChange={handleChange}
                placeholder="e.g., 22:00:00"
                className="border rounded px-3 py-2 bg-background"
              />
            </div>
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Location</label>
            <input
              name="location"
              value={event.location || ""}
              onChange={handleChange}
              placeholder="Event venue or room"
              className="border rounded px-3 py-2 bg-background"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Description</label>
            <textarea
              name="description"
              value={event.description || ""}
              onChange={handleChange}
              rows="4"
              placeholder="Describe the event here..."
              className="border rounded px-3 py-2 bg-background resize-y"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(`/event/${id}`)}
              className="px-4 py-2 rounded-md text-sm border border-gray-300 hover:bg-accent"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}

export default EditEvent;
