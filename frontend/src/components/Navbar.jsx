import React, { useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { useNavigate } from "react-router-dom";
import { Link } from 'react-router-dom';
import { User, Heart, Plus, MapPin } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const isToken = Boolean(localStorage.getItem("token"));
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }
  const isAdmin = Boolean(user?.isAdmin);

  return (
    <nav className="w-full shadow-sm bg-background/80 backdrop-blur-md border-b border-gray-200/40 dark:border-gray-700/30 fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 relative">

          {/* THEME TOGGLE: pinned to very left */}
          <div className="absolute left-2 top-1/2 -translate-y-1/2 z-40">
            <div className="w-9 h-9 rounded-md flex items-center justify-center bg-card text-foreground">
              <ThemeToggle />
            </div>
          </div>

          {/* LEFT: Add Event (admin) */}
          <div className="flex items-center gap-3 pl-16">
            {isAdmin && (
              <button
                type="button"
                className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md shadow-sm bg-primary text-primary-foreground hover:opacity-95"
                onClick={() => navigate("/add")}
              >
                <Plus className="inline-block w-4 h-4 mr-2" />
                Add Event
              </button>
            )}
          </div>

          {/* CENTER: Brand */}
          <div className="flex-1 flex items-center justify-center">
            <a href="/dashboard" className="flex items-center space-x-3" aria-label="Event Connect Dashboard">
              <span className="text-lg font-semibold tracking-wide text-foreground">
                <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                  Event Connect
                </span>
              </span>
            </a>
          </div>

          {/* RIGHT: Map, Favorites, Profile/Sign in */}
          <div className="hidden sm:flex sm:items-center sm:space-x-6 navbar-right">
            <a href="/map" className="flex items-center gap-2 text-muted hover:text-foreground">
              <MapPin className="w-4 h-4" /> <span className="text-sm">Map</span>
            </a>

            <a href="/favorites" className="flex items-center gap-2 text-muted hover:text-foreground">
              <Heart className="w-4 h-4" /> <span className="text-sm">Favorites</span>
            </a>

            {isToken ? (
              <a href="/profile" className="flex items-center gap-2 text-muted hover:text-foreground">
                <User className="w-4 h-4" /> <span className="text-sm">My Profile</span>
              </a>
            ) : (
              <a href="/login" className="flex items-center gap-2 text-muted hover:text-foreground">
                <User className="w-4 h-4" /> <span className="text-sm">Sign in</span>
              </a>
            )}
          </div>

          {/* Mobile menu toggle */}
          <div className="flex sm:hidden">
            <button
              onClick={() => setOpen((s) => !s)}
              type="button"
              aria-expanded={open}
              aria-label="Toggle menu"
              className="inline-flex items-center justify-center p-2 rounded-md text-foreground hover:bg-card/50 focus:outline-none"
            >
              {open ? (
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="sm:hidden border-t border-gray-200/40 dark:border-gray-700/30 bg-card">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <a href="/dashboard" className="block px-3 py-2 rounded-md text-base font-medium text-foreground hover:bg-card/50">Home</a>
              <a href="/map" className="block px-3 py-2 rounded-md text-base font-medium text-foreground hover:bg-card/50">Map</a>
              <a href="/favorites" className="block px-3 py-2 rounded-md text-base font-medium text-foreground hover:bg-card/50">Favorites</a>
              {isToken ? (
                <a href="/profile" className="block px-3 py-2 rounded-md text-base font-medium text-foreground hover:bg-card/50">My Profile</a>
              ) : (
                <a href="/login" className="block px-3 py-2 rounded-md text-base font-medium text-foreground hover:bg-card/50">Sign in</a>
              )}
              {isAdmin && (
                <a href="/add" className="block w-full text-center px-3 py-2 rounded-md text-base font-medium bg-primary text-primary-foreground hover:opacity-95">New Event</a>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}