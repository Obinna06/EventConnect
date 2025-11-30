import React from "react";
import Navbar from '../components/Navbar';
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useMemo } from "react";
// intentionally not importing local CSS to avoid layout poisoning
import { BACKEND_URL } from "../config.js";

import ImageHolder from "../components/imageHolder";
import Square from "../components/Square.jsx";
import TagPill from "../components/TagPill";
import Footer from "../components/Footer.jsx";
import parseDay from "../utils/dayParser.js";
import parseTime from "../utils/timeParser.js";
import { Calendar, Clock, MapPin, Users, Mail, ExternalLink, Info, CheckCircle, Edit3, Heart } from "lucide-react";


function formatDate(d) {
  try {
    return new Date(d).toLocaleString();
  } catch {
    return d;
  }
}

const pretty = (v) => {
  if (v === null || v === undefined) return "—";
  if (typeof v === "string") {
    if (v.startsWith("http://") || v.startsWith("https://"))
      return <a className="text-indigo-600 hover:underline" href={v} target="_blank" rel="noreferrer">{v}</a>;
    return v;
  }
  if (Array.isArray(v)) return v.length ? v.join(", ") : "—";
  if (typeof v === "object") return JSON.stringify(v, null, 2);
  return String(v);
};

// derive usable image src from common DB shapes
function getImageSrc(val) {
  if (!val) return null;
  if (typeof val === "string" && val.trim() !== "") return val;
  if (typeof val === "object") {
    if (val.url) return val.url;
    if (val.src) return val.src;
    if (val.filename) return `${BACKEND_URL}/${val.filename}`;
    if (val.path) return `${BACKEND_URL}/${val.path}`;
    // mongo-like oid objects not directly usable here
    return null;
  }
  return null;
}



function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [currentImage, setCurrentImage] = useState(null);
  const [user, setUser] = useState(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/data`);
        const all = await res.json();
        const found = all.find((e) => {
          if (!e) return false;
          if (e._id === id) return true;
          if (typeof e._id === "object" && e._id?.$oid === id) return true;
          if (e.id === id) return true;
          return false;
        });
        setEvent(found || null);
      } catch (err) {
        console.error("Error fetching event:", err);
        setEvent(null);
      }
    };
    fetchEvent();
  }, [id]);


  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/data/${id}`);
        if (!res.ok) throw new Error("Failed to fetch event");
        const payload = await res.json().catch(() => ({}));
        // controllers sometimes return { data: <event> } or the event directly
        const fullEvent = payload.data ?? payload;
        setEvent(fullEvent || null);
      } catch (err) {
        console.error(err);
        setError("Could not load event.");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // Ensure club object is populated when event only contains a club id.
  useEffect(() => {
    if (!event) return;
    // detect possible id fields
    const possibleId =
      (event.club && typeof event.club === "string" && event.club) ||
      event.clubId ||
      event.societyId ||
      event.organiserId ||
      event.hostId ||
      (event.club && (event.club.$oid || event.club["$oid"]));

    // if we already have a club object with a name or logo, nothing to do
    if (event.club && typeof event.club === "object" && (event.club.name || event.club.logo || event.club.image)) return;
    if (!possibleId) return;

    let cancelled = false;
    (async () => {
      try {
        // use same club endpoint pattern as Profile.jsx
        const res = await fetch(`${BACKEND_URL}/api/search/clubs/${possibleId}`);
        if (!res.ok) return;
        const payload = await res.json().catch(() => ({}));
        const club = payload.data ?? payload;
        if (club && !cancelled) {
          setEvent((prev) => (prev ? { ...prev, club } : prev));
        }
      } catch (e) {
        console.warn("Failed to fetch club for event:", e);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [event]);

  // load current user from backend using JWT token (preferred flow in this project)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
        });
        if (!res.ok) {
          // don't treat as fatal; just leave user null
          console.warn('Failed to fetch /me', res.status);
          return;
        }
        const json = await res.json().catch(() => ({}));
        const u = json.user ?? json;
        if (!cancelled) {
          setUser(u);
          // persist for other components that expect it (safe fallback)
          try { localStorage.setItem("user", JSON.stringify(u)); } catch { }
        }
      } catch (e) {
        console.warn('Error fetching /me', e);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // sync initial favorite state when user or event arrives
  useEffect(() => {
    if (!user || !event) {
      setIsFavorited(false);
      return;
    }
    const favs = user.favoritedEvents ?? user.favorited ?? [];
    const eventId = String(event._id ?? event.id ?? id);
    setIsFavorited(Array.isArray(favs) && favs.some((f) => String(f) === eventId));
  }, [user, event, id]);

  // toggle favorite: optimistic UI, persists to backend and updates local user state/localStorage
  async function toggleFavorite() {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const eventId = event._id || event.id || id;
    const willAdd = !isFavorited;
    // optimistic
    setIsFavorited(willAdd);

    try {
      const res = await fetch(`${BACKEND_URL}/api/user/favorites`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ eventId, action: willAdd ? "add" : "remove" }),
      });

      // try alternate path if API shape differs
      if (!res.ok) {
        const alt = await fetch(`${BACKEND_URL}/api/users/favorites`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ eventId, action: willAdd ? "add" : "remove" }),
        });
        if (!alt.ok) throw new Error("Failed to update favorites");
      }

      // update local user state to match
      setUser((prev) => {
        if (!prev) return prev;
        const prevFavs = Array.isArray(prev.favoritedEvents) ? [...prev.favoritedEvents] : [];
        const idx = prevFavs.findIndex((f) => String(f) === String(eventId));
        if (willAdd) {
          if (idx === -1) prevFavs.push(eventId);
        } else {
          if (idx !== -1) prevFavs.splice(idx, 1);
        }
        const updated = { ...prev, favoritedEvents: prevFavs };
        try { localStorage.setItem("user", JSON.stringify(updated)); } catch { }
        return updated;
      });
    } catch (e) {
      console.warn("Failed to toggle favorite:", e);
      // revert optimistic state
      setIsFavorited(!willAdd);
    }
  }

  // compute edit rights after user & event are available
  const canEdit = useMemo(() => {
    if (!user || !user.isAdmin || !event) return false;
    if (!Array.isArray(user.adminOf)) return false;
    const eventClubId = (event.clubId || event.club?._id || event.organiserId || event.hostId || "").toString();
    return user.adminOf.some((id) => id.toString() === eventClubId);
  }, [user, event]);


  // always compute candidates (keeps hooks/order stable)
  const singleImage =
    (event && (event.imageUrl || event.image || event.img || event.photo || event.image_url || event.imageURL || event.poster)) ||
    null;

  const gallery = event
    ? (Array.isArray(event.images) && event.images.length ? event.images
      : Array.isArray(event.photos) && event.photos.length ? event.photos
        : Array.isArray(event.gallery) && event.gallery.length ? event.gallery
          : event.imageArray || [])
    : [];

  const firstImage = gallery.length ? gallery[0] : singleImage;
  useEffect(() => {
    setCurrentImage(firstImage || null);
  }, [firstImage]);

  if (!event) return <div className="p-6"><p className="text-sm text-gray-500">Loading event details...</p></div>;

  const clubId =
    event.club?._id ||
    event.clubId ||
    event.societyId ||
    event.organiser?.id ||
    event.organiserId ||
    event.host?.id ||
    event.hostId ||
    (event.club && (event.club["$oid"] || event.club)) ||
    null;

  const clubName =
    event.club?.name ||
    event.society ||
    event.organiser?.name ||
    event.host?.name ||
    event.clubName ||
    null;

  const shownKeys = new Set([
    "_id", "eventName", "date", "start", "end", "startTime", "endTime", "location", "venue", "description",
    "RSVPNeeded", "muLifeLink", "imageUrl", "image", "img", "photo", "poster", "images", "photos", "gallery",
    "tags", "category", "type", "capacity", "maxAttendees", "attendees", "registered", "club", "clubId", "societyId", "organiser", "host",
    "clubName", "contactEmail", "contactPhone", "tagline", "subtitle", "cost", "price"
  ]);

  const otherData = Object.fromEntries(
    Object.entries(event).filter(([k]) => !shownKeys.has(k)).map(([k, v]) => [k, v])
  );

  const imageSrc = getImageSrc(currentImage || singleImage);

  // use parseDay to show weekday when possible
  const dateSource = event?.date || event?.start || null;
  const dayName = dateSource ? parseDay(dateSource) : null;
  const dateDisplay =
    dateSource === null
      ? "—"
      : dayName
        ? `${dayName}, ${typeof dateSource === "string" ? dateSource : formatDate(dateSource)}`
        : typeof dateSource === "string"
          ? dateSource
          : formatDate(dateSource);

  // ----- duration helpers ------------------------------------------------
  function parseTimeToDate(timeOrIso, fallbackDate) {
    // timeOrIso can be "14:30:00", "14:30", or a full ISO date string
    if (!timeOrIso) return null;
    // try HH:MM(:SS)
    const m = String(timeOrIso).trim().match(/^([01]?\d|2[0-3]):([0-5]?\d)(?::([0-5]?\d))?$/);
    if (m) {
      const d = fallbackDate ? new Date(fallbackDate) : new Date();
      if (isNaN(d.getTime())) d = new Date(); // fallback
      d.setHours(parseInt(m[1], 10), parseInt(m[2], 10), m[3] ? parseInt(m[3], 10) : 0, 0);
      return d;
    }
    // try full ISO / date parse
    const iso = new Date(timeOrIso);
    if (!isNaN(iso.getTime())) return iso;
    return null;
  }

  function formatDuration(ms) {
    if (ms == null || ms <= 0) return null;
    let secs = Math.floor(ms / 1000);
    const days = Math.floor(secs / 86400); secs -= days * 86400;
    const hours = Math.floor(secs / 3600); secs -= hours * 3600;
    const minutes = Math.floor(secs / 60);
    const parts = [];
    if (days) parts.push(`${days}d`);
    if (hours) parts.push(`${hours}h`);
    if (minutes) parts.push(`${minutes}m`);
    if (parts.length === 0) return "<1m";
    return parts.join(" ");
  }

  // compute duration (tries multiple event shapes)
  const computedDuration = (() => {
    try {
      const startCandidate = event.startTime || event.start;
      const endCandidate = event.endTime || event.end;
      if (!startCandidate || !endCandidate) return null;
      const startDate = parseTimeToDate(startCandidate, event.date || event.start);
      const endDate = parseTimeToDate(endCandidate, event.date || event.start);
      if (!startDate || !endDate) return null;
      // if end appears before start but times are likely same-day times, assume end is next day
      let diff = endDate - startDate;
      if (diff < 0 && Math.abs(diff) < 24 * 3600 * 1000) {
        // add 24h to end
        diff += 24 * 3600 * 1000;
      }
      return diff > 0 ? formatDuration(diff) : null;
    } catch {
      return null;
    }
  })();
  // ----- end duration helpers --------------------------------------------

  return (
    <div className="bg-background min-h-screen text-foreground">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        {/* header with absolute left/right so title stays centered */}
        <div className="mb-6 relative">
          <div className="absolute left-0 top-0">
            <button onClick={() => navigate(-1)} className="text-sm text-gray-500 hover:underline">← Back</button>
          </div>

          <div className="absolute right-0 top-0 text-right">
            <span className="text-xs text-gray-500 mr-2">ID:</span>
            <span className="text-xs text-muted-foreground">{String(event._id || event.id || '')}</span>
          </div>
        </div>

        <article className="mx-auto w-full max-w-5xl text-left bg-card/80 backdrop-blur-md rounded-lg shadow-lg p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-4 gap-8 relative">

          {/* Visual / gallery column */}
          <aside className="col-span-1 lg:col-span-1">
            {/* thicker border around the visual square */}
            <div className="rounded-lg bg-gray-50 dark:bg-gray-800 border-4 border-gray-200/40 dark:border-gray-700/40 p-1">
              <div className="rounded-md overflow-hidden">
                {/* ImageHolder shows a placeholder if src is falsy */}
                <ImageHolder src={imageSrc} alt={event.eventName || "Event image"} className="w-full h-96 object-cover" />
              </div>
            </div>

            {gallery.length > 0 && (
              <div className="mt-4 grid grid-cols-5 gap-3">
                {gallery.map((src, i) => {
                  const thumb = getImageSrc(src) || (typeof src === 'string' ? src : null);
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCurrentImage(src)}
                      className="rounded overflow-hidden border-2 border-transparent hover:border-primary transition"
                    >
                      <ImageHolder
                        src={thumb}
                        alt={`${event.eventName} ${i + 1}`}
                        className="w-full h-16 object-cover"
                        size={64}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </aside>



          {/* Main information column */}
          <div className="col-span-1 lg:col-span-3">
            {/* Event name with a subtle line behind it */}
            <header className="mb-6 relative">
              {/* thin line behind the title (z-0) */}
              <div className="absolute left-0 right-0 top-1/2 h-px bg-gray-200/40 z-0" />
              {/* title sits above the line and gets the page background so the bg is visible */}
              <h1 className="relative inline-block text-4xl font-extrabold leading-tight px-3 z-10 bg-background/90">
                {event.eventName || "Untitled Event"}
              </h1>

              {/* society / organiser directly under the title (capsule with image + name) */}

              {event.tagline && <p className="mt-2 text-lg text-muted-foreground">{event.tagline}</p>}
            </header>

            <div className="mb-6 flex items-center justify-between">
              <div className="mt-3 bg-primary/10 inline-block px-10 py-1 rounded-full border border-primary/30">
                {clubName ? (
                  clubId ? (
                    <Link
                      to={`/clubs/${clubId}`}
                      className="inline-flex items-center gap-3 px-2 py-1 rounded-full bg-card hover:shadow-sm"
                    >
                      <img
                        src={
                          (event.club && (event.club.logo || event.club.image || event.club.photo)) ||
                          (event.organiser && (event.organiser.logo || event.organiser.image)) ||
                          "/src/assets/MAYNOOTHLOGO.png"
                        }
                        alt={clubName}
                        className="w-8 h-8 rounded-md object-cover"
                      />
                      <span className="text-lg font-semibold text-indigo-600 hover:underline">{clubName}</span>
                    </Link>
                  ) : (
                    <div className="inline-flex items-center gap-3 px-2 py-1 rounded-full bg-card border border-border">
                      <img
                        src={
                          (event.club && (event.club.logo || event.club.image || event.club.photo)) ||
                          "/src/assets/MAYNOOTHLOGO.png"
                        }
                        alt={clubName}
                        className="w-8 h-8 rounded-md object-cover"
                      />
                      <div className="text-lg font-semibold">{clubName}</div>
                    </div>
                  )
                ) : (
                  <div className="text-base">{event.organiser || event.host || '—'}</div>
                )}
              </div>

              <div className="flex items-center gap-3">
                {/* Favorite button - visible to logged-in users */}
                <button
                  type="button"
                  onClick={toggleFavorite}
                  aria-pressed={isFavorited}
                  title={isFavorited ? "Remove from favorites" : "Add to favorites"}
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full transition ${isFavorited ? "bg-yellow-400 text-white" : "bg-transparent border border-gray-200 text-gray-700"
                    }`}
                >
                  <Heart className={`w-4 h-4 ${isFavorited ? "text-white" : "text-gray-700"}`} />
                  <span className="text-sm">{isFavorited ? "Saved" : "Save"}</span>
                </button>

                {canEdit && (
                  <button
                    type="button"
                    onClick={() => navigate(`/edit/${event._id}`)}
                    className="ml-2 px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                  >
                    Edit event
                  </button>
                )}
              </div>
            </div>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* Date */}
              <div>
                <div className="text-xs text-gray-500 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>Date</span>
                </div>
                <div className="text-lg font-medium">{dateDisplay}</div>
                {/* small detail line (originally showed start/end fallback) */}
                <div className="text-sm text-muted-foreground mt-1">
                  {dayName ? (typeof dateSource === "string" ? dateSource : formatDate(dateSource)) : (dateSource ? String(dateSource) : '—')}
                </div>
              </div>

              {/* Time */}
              <div>
                <div className="text-xs text-gray-500 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>Time</span>
                </div>
                <div className="text-lg font-medium">
                  {event.startTime || event.start
                    ? `${parseTime(event.startTime || event.start) || event.startTime || formatDate(event.start)}${event.endTime ? ` — ${parseTime(event.endTime) || event.endTime}` : event.end ? ` — ${formatDate(event.end)}` : ''}`
                    : '—'}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {computedDuration ? `Duration: ${computedDuration}` : (event.startTime || event.start ? (event.endTime || event.end ? 'Duration unavailable' : '') : '')}
                </div>
              </div>

              {/* Where */}
              <div>
                <div className="text-xs text-gray-500 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>Where</span>
                </div>
                <div className="text-lg font-medium">{event.location || event.venue || '—'}</div>
                {event.building && <div className="text-sm text-muted-foreground mt-1">{event.building}</div>}
              </div>
            </section>

            {/* tags after details (user requested order: name, society, details, tags) */}
            <div className="mb-6">
              <div className="flex flex-wrap gap-2">
                {Array.isArray(event.tags) && event.tags.map((t, i) => (
                  <TagPill key={i} tag={t} />
                ))}
              </div>
            </div>

            <section className="mb-6">
              <h3 className="text-sm text-gray-500 mb-2">Description</h3>
              <div className="prose max-w-none text-base text-foreground whitespace-pre-wrap">{event.description || 'No description provided.'}</div>
            </section>

            <section className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>
                <div className="text-sm text-muted-foreground mt-1">RSVP: {event.RSVPNeeded ? 'Yes' : 'No'}</div>
              </div>

              <div>
                <div className="text-xs text-gray-500">MuLife Link</div>
                <div className="text-base">
                  {event.muLifeLink ? <a className="text-indigo-600 hover:underline" href={event.muLifeLink} target="_blank" rel="noreferrer">View on MU Life</a> : '—'}
                </div>
              </div>
            </section>

            {Object.keys(otherData).length > 0 && (
              <section className="mt-4 border-t pt-4 text-sm text-gray-600">
                <h4 className="text-xs text-gray-500 mb-2">Other data</h4>
                <div className="space-y-3">
                  {Object.entries(otherData).map(([k, v]) => (
                    <div key={k} className="grid grid-cols-4 gap-3 items-start">
                      <div className="text-xs text-gray-500">{k}</div>
                      <pre className="col-span-3 bg-gray-50 dark:bg-gray-800 p-3 rounded text-xs overflow-auto">{pretty(v)}</pre>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}

export default EventDetails;