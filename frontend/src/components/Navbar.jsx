// frontend/src/components/Navbar.jsx
import React, { useState, useEffect } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { useNavigate } from "react-router-dom";
import { BACKEND_URL } from "../config.js"; // NEW: backend URL

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [clubs, setClubs] = useState([]);           // NEW: clubs for dropdown
  const [selectedClub, setSelectedClub] = useState(""); // NEW

  const navigate = useNavigate();

  // CHANGED: use isToken instead of isLoggedIn
  const isToken = Boolean(localStorage.getItem("token"));

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const isSuperAdmin = !!user?.isSuperAdmin;        // NEW
  const isClubAdmin = !!user?.isAdmin;              // NEW (regular club admin)
  const canCreateEvents = isSuperAdmin || isClubAdmin; // NEW

  // NEW — fetch clubs for dropdown
  useEffect(() => {
    if (!isToken) return;
    (async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/search/clubs`);
        const data = await res.json();
        if (data.success && Array.isArray(data.data)) {
          setClubs(data.data);
        }
      } catch (err) {
        console.error("Failed to load clubs:", err);
      }
    })();
  }, [isToken]);

  // NEW — handle dropdown selection
  const handleClubSelect = (e) => {
    const id = e.target.value;
    setSelectedClub(id);
    if (id) navigate(`/clubs/${id}`);
  };

  return (
    <nav className="w-full shadow-sm bg-background/80 backdrop-blur-md border-b border-gray-200/40 dark:border-gray-700/30 fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ">
        <div className="flex items-center justify-between h-16 relative ">
          {/* Theme toggle */}
          <div className="w-9 h-9 rounded-md flex items-center justify-center bg-blue-600 text-white">
            <ThemeToggle />
          </div>

          {/* Brand */}
          <div className="flex items-center ">
            <a
              href="/dashboard"
              className="flex items-center space-x-3"
              aria-label="Event Connect Dashboard"
            >
              <span className="ml-3 text-lg font-semibold tracking-wide text-gray-900">
                <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                  Event Connect
                </span>
              </span>
            </a>
          </div>

          {/* Desktop nav */}
          <div className="hidden sm:flex sm:items-center sm:space-x-6">
            <a
              href="/dashboard"
              className="text-sm font-medium px-2 py-1 rounded-md text-foreground"
            >
              Home
            </a>
            <a
              href="/map"
              className="text-sm font-medium px-2 py-1 rounded-md text-foreground"
            >
              Map
            </a>
            <a
              href="/favorites"
              className="text-sm font-medium px-2 py-1 rounded-md text-foreground"
            >
              Favorites
            </a>

            {/* NEW: club dropdown */}
            {isToken && (
              <select
                value={selectedClub}
                onChange={handleClubSelect}
                className="text-sm font-medium px-2 py-1 rounded-md bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100 border"
              >
                <option value="">Clubs</option>
                {clubs.map((club) => (
                  <option key={club._id} value={club._id}>
                    {club.name}
                  </option>
                ))}
              </select>
            )}

            {/* Auth links */}
            <div>
              {!isToken ? (
                <a
                  href="/login"
                  className="text-sm font-medium px-2 py-1 rounded-md text-foreground"
                >
                  Log In
                </a>
              ) : (
                <a
                  href="/profile"
                  className="text-sm font-medium px-2 py-1 rounded-md text-foreground"
                >
                  My Profile
                </a>
              )}
            </div>

            {/* CHANGED: show Add Event if super admin OR club admin */}
            {canCreateEvents && (
              <button
                type="button"
                className="ml-2 inline-flex items-center px-3 py-1.5 text-sm rounded-md shadow-sm text-white bg-blue-600 hover:opacity-95"
                onClick={() => navigate("/events/new")}
              >
                Add Event
              </button>
            )}
          </div>

          {/* Mobile menu toggle */}
          <div className="flex sm:hidden">
            <button
              onClick={() => setOpen((s) => !s)}
              type="button"
              aria-expanded={open}
              aria-label="Toggle menu"
              className="inline-flex items-center justify-center p-2 rounded-md
                         text-gray-700 hover:text-gray-900 hover:bg-gray-100 focus:outline-none"
            >
              {open ? (
                // X icon
                <svg
                  className="w-6 h-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                // Hamburger icon
                <svg
                  className="w-6 h-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu (uses isToken / canCreateEvents, no isLoggedIn) */}
        {open && (
          <div className="sm:hidden border-t">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <a
                href="/dashboard"
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50"
              >
                Home
              </a>
              <a
                href="/map"
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50"
              >
                Map
              </a>
              <a
                href="/favorites"
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50"
              >
                Favorites
              </a>

              {isToken && (
                <a
                  href="/profile"
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50"
                >
                  My Profile
                </a>
              )}

              {!isToken && (
                <a
                  href="/login"
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50"
                >
                  Log In
                </a>
              )}

              {canCreateEvents && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate("/events/new");
                  }}
                  className="block w-full text-center px-3 py-2 rounded-md text-base font-medium bg-blue-600 text-white hover:opacity-95"
                >
                  Add Event
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
