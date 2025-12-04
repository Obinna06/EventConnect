// frontend/src/pages/EventDetails.jsx
import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import TagPill from "../components/TagPill";
import parseDay from "../utils/dayParser";
import parseTime from "../utils/timeParser";

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Ensure we always parse user safely
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/data/${id}`);
        if (!res.ok) throw new Error("Failed to fetch event");
        const data = await res.json();
        setEvent(data);
      } catch (err) {
        console.error(err);
        setError("Could not load event.");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // Authorisation logic updated
    const canEdit = useMemo(() => {
    if (!user || !event) return false;

    // super admin: full access
    const isSuperAdmin = !!user.isAdmin;
    if (isSuperAdmin) return true;

    // club admin: only events for clubs in adminOf
    const eventClubId =
      event.clubId?._id?.toString() ||
      event.clubId?.$oid?.toString() ||
      event.clubId?.toString();

    if (!eventClubId) return false;

    const adminOfIds = Array.isArray(user.adminOf)
      ? user.adminOf.map((id) => id.toString())
      : [];

    return adminOfIds.includes(eventClubId);
  }, [user, event]);


  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="flex items-center justify-center pt-24">
          <p>Loading event...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="flex items-center justify-center pt-24">
          <p className="text-red-500">{error || "Event not found."}</p>
        </div>
      </div>
    );
  }

  // Show fallback if no club name received
  const clubName =
    event.club?.name ||
    "Unknown Club";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="max-w-4xl mx-auto pt-24 pb-12 px-4">
        <header className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-1">{event.eventName}</h1>

            {/* Insert club name here */}
            <p className="text-base font-medium text-indigo-400">
              {clubName}
            </p>

            <p className="text-sm text-muted-foreground mt-1">
              {parseDay(event.date)} • {event.date}
            </p>
            <p className="text-sm text-muted-foreground">
              {parseTime(event.startTime)}
              {event.endTime && ` - ${parseTime(event.endTime)}`} •{" "}
              {event.location}
            </p>
          </div>

          {/* Show edit ONLY if correct admin or super admin */}
          {canEdit && (
            <button
              type="button"
              onClick={() => navigate(`/edit/${event._id}`)}
              className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              Edit event
            </button>
          )}
        </header>

        <section className="bg-card border border-border rounded-lg p-4 mb-4">
          <h2 className="text-lg font-semibold mb-2">Description</h2>
          <p className="text-sm leading-relaxed">{event.description}</p>
        </section>

        {Array.isArray(event.tags) && event.tags.length > 0 && (
          <section className="bg-card border border-border rounded-lg p-4">
            <h2 className="text-lg font-semibold mb-2">Tags</h2>
            <div className="flex flex-wrap gap-2">
              {event.tags.map((tag, i) => (
                <TagPill key={i} tag={tag} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
