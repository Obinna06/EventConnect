import React from "react";
import Square from "./Square";
import './SquareHolder.css';
/**
 * SquareHolder
 *
 * Displays a list of tasks using the Square component.
 * Uses flexbox with wrapping so items flow into rows based on available width.
 *
 * Props:
 * - tasks: array of task objects (each should have a unique `id` or `key`)
 * - minItemWidth: minimum width (px) for each square; determines how many fit per row
 * - gap: gap (px) between squares
 * - onTaskClick: callback(task) when a square is clicked
 *
 * Usage:
 * <SquareHolder tasks={tasks} minItemWidth={220} gap={12} onTaskClick={handle} />
 */
const SquareHolder = ({ tasks = [], minItemWidth = 220, gap = 12, onTaskClick = () => {} }) => {
    const containerStyle = {
        display: "flex",
        flexWrap: "wrap",
        gap: `${gap}px`,
        alignItems: "flex-start",
    };

    // Each item will try to be at least minItemWidth, but will shrink if needed.
    // Using 0 1 minWidth so items wrap to the next line when they cannot fit.
    const itemStyle = {
        flex: `0 1 ${minItemWidth}px`,
        boxSizing: "border-box",
    };

    return (
        <div className="squareholder" style={containerStyle}>
            
            {tasks.map((task) => {
                // Use logical OR to derive a stable key (avoids nullish operator compatibility issues).
                const key = task._id
                return (
                    <div key={key} style={itemStyle}>
                        <Square obj={task} onClick={() => onTaskClick(task)} />
                    </div>
                );
            })}
        </div>
    );
};


export default SquareHolder;