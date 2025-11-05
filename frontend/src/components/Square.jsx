// Square.jsx
// This represents a single event card.
// It displays event info and includes separate "View" and "Edit" buttons.

import "./Square.css";

const Square = ({ obj, onView, onEdit }) => {
  return (
    <div>
      <div className="square">
        <div className="square-content">
          {/* Display basic event info */}
          <h3>{obj.eventName}</h3>
          <h4>{obj.club?.name || "—"}</h4>
          <p>Date: {obj.date}</p>
          <p>Time: {obj.startTime} - {obj.endTime}</p>
          <p>Location: {obj.location}</p>

          {/* Action buttons for viewing and editing */}
          <div
            style={{
              marginTop: 12,
              display: "flex",
              gap: 8,
              justifyContent: "center",
            }}
          >
            {/* "View" button triggers the parent handler */}
            <button type="button" onClick={onView}>
              View
            </button>

            {/* "Edit" button navigates to the Edit page */}
            <button type="button" onClick={onEdit}>
              Edit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Square;
