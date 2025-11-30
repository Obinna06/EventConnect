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
          try { localStorage.setItem("user", JSON.stringify(u)); } catch {}
        }
      } catch (e) {
        console.warn('Error fetching /me', e);
      }
    })();
    return () => { cancelled = true; };
  }, []);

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
    "_id","eventName","date","start","end","startTime","endTime","location","venue","description",
    "RSVPNeeded","muLifeLink","imageUrl","image","img","photo","poster","images","photos","gallery",
    "tags","category","type","capacity","maxAttendees","attendees","registered","club","clubId","societyId","organiser","host",
    "clubName","contactEmail","contactPhone","tagline","subtitle","cost","price"
  ]);

  const otherData = Object.fromEntries(
    Object.entries(event).filter(([k]) => !shownKeys.has(k)).map(([k, v]) => [k, v])
  );

  const imageSrc = getImageSrc(currentImage || singleImage);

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
          {canEdit && (
            <button
              type="button"
              onClick={() => navigate(`/edit/${event._id}`)}
              className="absolute right-6 top-6 px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 z-20"
            >
              Edit event
            </button>
          )}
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
              {/* society / organiser directly under the title */}
              <div className="mt-3">
                {clubName ? (
                  clubId ? (
                    <Link to={`/clubs/${clubId}`} className="text-lg font-semibold text-indigo-600 hover:underline">{clubName}</Link>
                  ) : (
                    <div className="text-lg font-semibold">{clubName}</div>
                  )
                ) : (
                  <div className="text-base">{event.organiser || event.host || '—'}</div>
                )}
              </div>
              {event.tagline && <p className="mt-2 text-lg text-muted-foreground">{event.tagline}</p>}
            </header>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <div className="text-xs text-gray-500">When</div>
                <div className="text-lg font-medium">{event.date || formatDate(event.start) || '—'}</div>
                <div className="text-sm text-muted-foreground mt-1">{(event.startTime || event.start) ? `${event.startTime || formatDate(event.start)}${event.endTime ? ` — ${event.endTime}` : event.end ? ` — ${formatDate(event.end)}` : ''}` : '—'}</div>
              </div>

              <div>
                <div className="text-xs text-gray-500">Where</div>
                <div className="text-lg font-medium">{event.location || event.venue || '—'}</div>
                {event.building && <div className="text-sm text-muted-foreground mt-1">{event.building}</div>}
              </div>

              <div>
                <div className="text-xs text-gray-500">Details</div>
                <div className="text-lg font-medium">{event.capacity || event.maxAttendees || '—'}</div>
                <div className="text-sm text-muted-foreground mt-1">RSVP: {event.RSVPNeeded ? 'Yes' : 'No'}</div>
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
                <div className="text-xs text-gray-500">Cost</div>
                <div className="text-base font-medium">{event.cost || event.price || 'Free'}</div>
              </div>

              <div>
                <div className="text-xs text-gray-500">Attendees</div>
                <div className="text-base font-medium">{Array.isArray(event.attendees) ? event.attendees.length : (event.registered ?? '—')}</div>
              </div>

              <div>
                <div className="text-xs text-gray-500">Contact</div>
                <div className="text-base">
                  {event.contactEmail && <div className="mb-1">Email: <a className="text-indigo-600" href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a></div>}
                  {event.contactPhone && <div>Phone: {event.contactPhone}</div>}
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-500">External</div>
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
    </div>
  );
}

export default EventDetails;