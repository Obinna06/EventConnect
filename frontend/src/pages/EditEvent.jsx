// frontend/src/pages/EditEvent.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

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
    // clubId will be preserved from fetch
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/data/${id}`);
        if (!res.ok) throw new Error("Failed to fetch event");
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

      const res = await fetch(`http://localhost:5000/api/data/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(event),
      });

      if (!res.ok) {
        const msg = await res.text();
        console.error("Update error:", msg);
        throw new Error("Failed to update event");
      }

      alert("Event updated successfully!");
      navigate("/dashboard");
    } catch (err) {
      console.error("Error updating event:", err);
      alert("There was a problem updating the event.");
    }
  };

  if (loading) return <p style={{ padding: 20 }}>Loading event...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Edit Event</h2>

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
            placeholder="e.g. 2025-12-12"
          />
        </label>

        <label>
          Start Time:
          <input
            name="startTime"
            value={event.startTime || ""}
            onChange={handleChange}
            placeholder="e.g. 14:30"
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
