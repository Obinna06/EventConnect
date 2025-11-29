import Navbar from '../components/Navbar';
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./EventDetails.css";
import { BACKEND_URL } from "../config.js";

function EventDetails() {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/data`);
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
    // ⬇⬇ NEW WRAPPER: centers the card perfectly
    <div className="event-details-wrapper">
      <Navbar />

      <div className="event-details-container">
        <button onClick={() => navigate(-1)} className="back-button">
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
    </div>
  );
}

export default EventDetails;