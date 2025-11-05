// Dashboard.jsx
// This page loads all events from the backend and displays them in a grid using SquareHolder.
// Each card now includes separate "View" and "Edit" buttons.

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SquareHolder from "../components/SquareHolder";

function Dashboard() {
  const [data, setData] = useState(null);  // Stores fetched events
  const navigate = useNavigate();          // Used to navigate between pages

  // Fetch all events from the backend API when component loads
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/data");
        if (!res.ok) throw new Error("Failed to fetch events");
        const json = await res.json();
        setData(json);  // Save events in state
      } catch (error) {
        console.error("Error loading events:", error);
      }
    };
    fetchData();
  }, []);

  // Handler for "View" button (placeholder for future use)
  const handleView = (eventData) => {
    alert(`Viewing: ${eventData.eventName}`);
  };

  // Handler for "Edit" button — redirects to edit form page
  const handleEdit = (eventData) => {
    navigate(`/edit/${eventData._id}`);
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Event Dashboard</h1>

      {/* If data exists, display events using SquareHolder */}
      {data ? (
        <SquareHolder tasks={data} onView={handleView} onEdit={handleEdit} />
      ) : (
        <p>Loading data...</p>
      )}
    </div>
  );
}

export default Dashboard;


// I HAVE PUT THE CURRENT TASK SCHEMA BELOW, IT IS IN JSON FORMAT
// USE THE NAMES ON THE LEFT HAND SIDE TO GRAB THE DATA FROM AN OBJECT

// {
//     "_id":{"$oid":"68e7deb66c1c8cb3254a235c"},
//     "eventName":"DUMMY MEETING",
//     "date":"12/12/2025",
//     "startTime":"14:30:00",
//     "endTime":"16:00:00",
//     "RSVPNeeded":true,
//     "location":"TSI 1",
//     "description":"DUMMY TEXT",
//     "tags":["commuter","stem","sport"],
//     "createdBy":{"$oid":"6712345678901234567890ab"},
//     "muLifeLink":"https://mulife.ie"
//     "clubId": {"$oid":"68e8ee4fcb948e0ad9fd4120"} //THIS LINKS TO SEPERATE MONGODB DATABASE FOR CLUBS
// }

// each lookup will take the clubId from the event and match it to the _id in the clubs collection
// then it will add a "club" field to the event containing the matched club document
// so you can access the club data like event.club.name, event.club.description, etc.