// Dashboard.jsx
// This page loads all events from the backend, supports searching/filtering,
// and displays them in a grid using SquareHolder.
// Each card can use separate "View" and "Edit" handlers.

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import SquareHolder from "../components/SquareHolder";
import SearchFilter from "../components/SearchFilter";

function Dashboard() {
  const [data, setData] = useState([]);      // Stores fetched events
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();            // Used to navigate between pages

  /**
   * Fetch all events (default view)
   */
  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("http://localhost:5000/api/data");
      if (!response.ok) {
        throw new Error("Failed to fetch data");
      }
      const result = await response.json();
      setData(result);
    } catch (err) {
      console.error("FETCH ERROR", err);
      setError("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle search with filters
   * Builds query string from search parameters
   */
  const handleSearch = async (searchParams) => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams();

      // Only add non-empty parameters
      Object.keys(searchParams).forEach((key) => {
        if (searchParams[key]) {
          queryParams.append(key, searchParams[key]);
        }
      });

      const queryString = queryParams.toString();
      const url = queryString
        ? `http://localhost:5000/api/search?${queryString}`
        : "http://localhost:5000/api/data";

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to search events");
      }
      const result = await response.json();

      // Handle different response formats ({ success, data } or raw array)
      if (result && result.success) {
        setData(result.data || []);
      } else {
        setData(result || []);
      }
    } catch (err) {
      console.error("SEARCH ERROR", err);
      setError("Failed to search events");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Reset filters and show all events
   */
  const handleReset = () => {
    fetchAllData();
  };

  /**
   * Load all events on component mount
   */
  useEffect(() => {
    fetchAllData();
  }, []);

  /**
   * Handler for "View" button
   * (You can later change this to navigate to a /view/:id route)
   */
  const handleView = (eventData) => {
    alert(`Viewing: ${eventData.eventName}`);
  };

  /**
   * Handler for "Edit" button — redirects to edit form page
   */
  const handleEdit = (eventData) => {
    navigate(`/edit/${eventData._id}`);
  };

  return (
    <div style={{ padding: 20 }}>
      <Navbar />
      <h1>Event Dashboard</h1>

      {/* Search and Filter Component */}
      <SearchFilter onSearch={handleSearch} onReset={handleReset} />

      {/* Loading State */}
      {loading && <p>Loading events...</p>}

      {/* Error State */}
      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      {/* Event Display */}
      {!loading && !error && data && data.length > 0 ? (
        <SquareHolder tasks={data} onView={handleView} onEdit={handleEdit} />
      ) : (
        !loading &&
        !error && <p>No events found matching your criteria</p>
      )}
    </div>
  );
}

export default Dashboard;
