// Import React functions and router hooks
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

import { BACKEND_URL } from "../config.js";

function EditEvent() {
  // Get event ID from URL parameter (e.g., /edit/6712abc123)
  const { id } = useParams();

  // useNavigate allows us to go back to the dashboard after saving
  const navigate = useNavigate();

  // Store event details in local state
  const [event, setEvent] = useState({
    eventName: "",
    date: "",
    startTime: "",
    endTime: "",
    location: "",
    description: "",
  });

  // Track loading state while fetching data
  const [loading, setLoading] = useState(true);

  // useEffect runs once when the component loads
  // It fetches the current event details from the backend by ID
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/data/${id}`);
        const data = await res.json();
        // Populate form with event data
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

  // Handle input field changes (form controlled components)
  const handleChange = (e) => {
    const { name, value } = e.target;
    setEvent((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // When the form is submitted, send the updated data to backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // PUT request sends updated event data to backend
      const res = await fetch(`${BACKEND_URL}/api/data/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(event),
      });

      if (!res.ok) {
        throw new Error("Failed to update event");
      }

      alert("Event updated successfully!");

      // Navigate back to dashboard after saving
      navigate("/dashboard");
    } catch (err) {
      console.error("Error updating event:", err);
      alert("There was a problem updating the event.");
    }
  };

  // If still loading data, show simple loading message
  if (loading) return <p style={{ padding: 20 }}>Loading event...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Edit Event</h2>

      {/* Main form for editing the event */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          maxWidth: "400px",
          margin: "auto",
        }}
      >
        {/* Input fields tied to event state */}
        <label>
          Event Name:
          <input
            name="eventName"
            value={event.eventName || ""}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Date:
          <input
            name="date"
            value={event.date || ""}
            onChange={handleChange}
            placeholder="e.g., 2025-12-12"
          />
        </label>

        <label>
          Start Time:
          <input
            name="startTime"
            value={event.startTime || ""}
            onChange={handleChange}
            placeholder="e.g., 14:30"
          />
        </label>

        <label>
          End Time:
          <input
            name="endTime"
            value={event.endTime || ""}
            onChange={handleChange}
            placeholder="e.g., 16:00"
          />
        </label>

        <label>
          Location:
          <input
            name="location"
            value={event.location || ""}
            onChange={handleChange}
            placeholder="Event venue or room"
          />
        </label>

        <label>
          Description:
          <textarea
            name="description"
            value={event.description || ""}
            onChange={handleChange}
            rows="4"
            placeholder="Describe the event here..."
          />
        </label>

        {/* Submit and Cancel buttons */}
        <div style={{ display: "flex", gap: 10 }}>
          <button type="submit">Save Changes</button>
          <button type="button" onClick={() => navigate("/dashboard")}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditEvent;

