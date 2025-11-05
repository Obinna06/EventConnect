// SquareHolder.jsx
// This component arranges all event cards (Squares) in a responsive grid layout.
// Each Square now has its own "View" and "Edit" button instead of relying on card clicks.

import Square from "./Square";

const SquareHolder = ({
  tasks = [],           // List of events passed from Dashboard
  minItemWidth = 220,   // Minimum card width
  gap = 12,             // Space between cards
  onView = () => {},    // Callback when "View" is clicked
  onEdit = () => {},    // Callback when "Edit" is clicked
}) => {

  // CSS grid styling for cards
  const containerStyle = {
    display: "grid",
    gridTemplateColumns: `repeat(auto-fill, minmax(${minItemWidth}px, 1fr))`,
    gap: `${gap}px`,
    justifyItems: "center",
  };

  const itemStyle = {
    width: "100%",
    cursor: "default",
  };

  // Render each Square (event card) with individual handlers
  return (
    <div style={containerStyle}>
      {tasks.map((task) => {
        const key = task._id;
        return (
          <div key={key} style={itemStyle}>
            <Square
              obj={task}
              onView={() => onView(task)} // called when View button pressed
              onEdit={() => onEdit(task)} // called when Edit button pressed
            />
          </div>
        );
      })}
    </div>
  );
};

export default SquareHolder;
