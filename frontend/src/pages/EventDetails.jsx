import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function EventDetails() {
  const { id } = useParams(); // 👈 Get event ID from the URL
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);

  useEffect(() => {
    // Fetch all events and find the one with the matching ID
    const fetchEvent = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/data");
        const allEvents = await response.json();
        const selectedEvent = allEvents.find((e) => e._id === id);
        setEvent(selectedEvent);
      } catch (error) {
        console.error("Error fetching event:", error);
      }
    };

    fetchEvent();
  }, [id]);

  if (!event) return <p>Loading event details...</p>;

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <button
        onClick={() => navigate(-1)}
        style={{
          marginBottom: "20px",
          backgroundColor: "#eee",
          border: "none",
          padding: "8px 12px",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
        ← Back
      </button>

      <h1>{event.eventName}</h1>
      <p>
        <strong>Date:</strong> {event.date}
      </p>
      <p>
        <strong>Time:</strong> {event.startTime} - {event.endTime}
      </p>
      <p>
        <strong>Location:</strong> {event.location}
      </p>
      <p>
        <strong>Description:</strong> {event.description}
      </p>
      <p>
        <strong>RSVP Needed:</strong> {event.RSVPNeeded ? "Yes" : "No"}
      </p>
      {event.muLifeLink && (
        <p>
          <a href={event.muLifeLink} target="_blank" rel="noopener noreferrer">
            Visit MU Life Page
          </a>
        </p>
      )}
    </div>
  );
}

export default EventDetails;
