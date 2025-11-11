// EditEvent.jsx
// This page allows users to modify an event’s details.
// It fetches a specific event by ID and sends a PUT request to update it.

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

function EditEvent() {
  const { id } = useParams();       // Extract event ID from URL
  const navigate = useNavigate();   // Used to return to Dashboard after saving

  // Local state for event info
  const [event, setEvent] = useState({
    eventName: "",
    date: "",
    startTime: "",
    endTime: "",
    location: "",
    description: "",
  });

  const [loading, setLoading] = useState(true); // Show loading while fetching data

  // Fetch existing event details from backend
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/data/${id}`);
        if (!res.ok) throw new Error("Failed to load event");
        const data = await res.json();
        setEvent(data);  // Populate the form with fetched event
      } catch (err) {
        console.error("Error fetching event:", err);
        alert("Failed to load event details.");
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  // Update state as user types into the form
  const handleChange = (e) => {
    const { name, value } = e.target;
    setEvent((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Send updated event data to backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:5000/api/data/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(event), // Send form data as JSON
      });
      if (!res.ok) throw new Error("Failed to update event");

      alert("Event updated successfully!");
      navigate("/dashboard"); // Redirect back to dashboard
    } catch (err) {
      console.error("Error updating event:", err);
      alert("There was a problem updating the event.");
    }
  };

  // Show loading text until data fetched
  if (loading) return <p style={{ padding: 20 }}>Loading event...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Edit Event</h2>

      {/* Form fields for editing event details */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          maxWidth: "420px",
          margin: "auto",
        }}
      >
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
            placeholder="YYYY-MM-DD"
          />
        </label>

        <label>
          Start Time:
          <input
            name="startTime"
            value={event.startTime || ""}
            onChange={handleChange}
            placeholder="e.g. 14:00"
          />
        </label>

        <label>
          End Time:
          <input
            name="endTime"
            value={event.endTime || ""}
            onChange={handleChange}
            placeholder="e.g. 16:00"
          />
        </label>

        <label>
          Location:
          <input
            name="location"
            value={event.location || ""}
            onChange={handleChange}
          />
        </label>

        <label>
          Description:
          <textarea
            name="description"
            value={event.description || ""}
            onChange={handleChange}
            rows={4}
          />
        </label>

        {/* Action buttons */}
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


