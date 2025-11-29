import Navbar from "../components/Navbar";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {BACKEND_URL, FRONTEND_URL} from "../config.js";

// this is some absolute copilot garbage that was spitted out. it looks horendous
// im literally just going to use this so we can see profile details and sign out etc

// TODO: rewrite this whole thing it looks awful.

export default function Profile() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const ac = new AbortController();

        // 1) Try localStorage first (Login stores "user")
        const stored = localStorage.getItem("user");
        if (stored) {
            try {
                setUser(JSON.parse(stored));
            } catch {}
            setLoading(false);
            return () => ac.abort();
        }

        // 2) Fallback: call backend /api/auth/me with Bearer token
        const token = localStorage.getItem("token");
        if (!token) {
            setLoading(false);
            return () => ac.abort();
        }

        (async () => {
            try {
                const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    signal: ac.signal
                });

                if (!res.ok) {
                    // Unauthorized -> clear token and user
                    if (res.status === 401) {
                        localStorage.removeItem("token");
                        localStorage.removeItem("user");
                        setUser(null);
                        setError("Not authenticated");
                        return;
                    }
                    throw new Error(`Fetch failed (${res.status})`);
                }

                const data = await res.json();
                const u = data.user ?? data;
                setUser(u);
                localStorage.setItem("user", JSON.stringify(u));
                setError(null);
            } catch (err) {
                if (err.name !== "AbortError") setError(err.message || "Fetch error");
            } finally {
                console.log("user", user);
                setLoading(false);
            }
        })();

        return () => ac.abort();
    }, []);

    const handleSignOut = async () => {
        // Clear client auth state first
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);

        // Optional: notify backend (fire-and-forget)
        fetch(`${BACKEND_URL}/api/auth/logout`, { method: "POST", credentials: "include" }).catch(() => {});

        // Return to the public dashboard and replace history so the back button won't return to a protected page
        navigate("/dashboard", { replace: true });
    };

    const name = user?.displayName ?? user?.name ?? "Unknown User";
    const email = user?.email ?? "No email";
    const photo = user?.photoURL ?? null;
    const isAdmin = Boolean(
        user?.isAdmin ||
        user?.admin ||
        user?.role === "admin" ||
        (Array.isArray(user?.roles) && user.roles.includes("admin"))
    );

    useEffect(() => {
        if (!user || loading || error) return;

        const el = document.querySelector(".text-sm.text-gray-500");
        if (!el) return;

        const cleanup = () => {
            const existing = el.querySelector(".admin-badge");
            if (existing) existing.remove();
        };

        cleanup();
        if (isAdmin) {
            const badge = document.createElement("span");
            badge.className =
                "admin-badge ml-2 inline-block px-2 py-0.5 rounded text-xs bg-yellow-100 text-yellow-800";
            badge.textContent = "Admin";
            el.appendChild(badge);
        }

        return cleanup;
    }, [user, loading, error, isAdmin]);

    return (
        <>
            <Navbar />

            <main className="max-w-2xl mx-auto px-4 py-8">
                <h1 className="text-2xl font-semibold mb-4">Profile</h1>

                {loading ? (
                    <div className="bg-white rounded-lg shadow-sm p-4 mb-4">Loading...</div>
                ) : error ? (
                    <div className="bg-red-50 text-red-700 rounded-lg shadow-sm p-4 mb-4">
                        Error loading profile: {error}
                    </div>
                ) : (
                    <>
                        <section className="bg-white rounded-lg shadow-sm p-4 mb-4">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center text-2xl text-gray-700">
                                    {photo ? (
                                        <img src={photo} alt="avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        (name || "U").slice(0, 1).toUpperCase()
                                    )}
                                </div>

                                <div className="flex-1">
                                    <div className="text-lg font-semibold">{name}</div>
                                    <div className="text-sm text-gray-500">{email}</div>
                                </div>

                                <div>
                                    <button
                                        onClick={handleSignOut}
                                        className="px-3 py-2 rounded-md border border-gray-200 bg-white text-sm hover:bg-gray-50"
                                    >
                                        Sign out
                                    </button>
                                </div>
                            </div>
                        </section>

                        <section className="bg-white rounded-lg shadow-sm p-4 mb-4">
                            <h2 className="text-lg font-medium mb-2">Favorites</h2>
                            <div className="text-gray-500">No favorites yet.</div>
                        </section>

                        <section className="bg-white rounded-lg shadow-sm p-4 mb-4">
                            <h2 className="text-lg font-medium mb-2">Clubs</h2>
                            <div className="text-gray-500">No clubs yet.</div>
                        </section>
                    </>
                )}
            </main>
        </>
    );
}
