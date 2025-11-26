import React, { useState } from "react";
import { ThemeToggle } from "./ThemeToggle";

// Note: If you have custom classes or color tokens in index.css (e.g. bg-primary, text-primary-foreground),
// this component references them. Tailwind fallbacks are included where sensible.


export default function Navbar() {
    const [open, setOpen] = useState(false);

    // safe checks for auth state
    const isToken = Boolean(localStorage.getItem('token'));
    let user = null;
    try {
      user = JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      user = null;
    }

    return (
        <nav className="w-full shadow-sm bg-background/80 backdrop-blur-md border-b border-gray-200/40 dark:border-gray-700/30  fixed top-0 left-0 right-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ">

                <div className="flex items-center justify-between h-16 relative ">
                                        <div
                        className="w-9 h-9 rounded-md flex items-center justify-center bg-primary text-primary-foreground bg-blue-600 text-white"
                    >
                        <ThemeToggle/>
                    </div>

                    

                    {/* Brand / Logo */}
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

                    {/* Desktop links */}
                    {/* <p className="text-sm"><span className="font-medium">{parseDay(obj.date)}</span></p> */}
                    <div className="hidden sm:flex sm:items-center sm:space-x-6">
                        <a
                            href="/dashboard" className="text-sm font-medium  px-2 py-1 rounded-md text-foreground"
                        >
                            Home
                        </a>
                        <a
                            href="/map" className="text-sm font-medium  px-2 py-1 rounded-md text-foreground"
                        >
                            Map
                        </a>
                        <a
                            href="/favorites" className="text-sm font-medium  px-2 py-1 rounded-md text-foreground"
                        >
                            Favorites
                        </a>
                        <a
                            href="/profile" className="text-sm font-medium  px-2 py-1 rounded-md text-foreground" 
                        >
                            My Profile
                        </a>
                        {/* profile / actions */}

                        <div>
                            {JSON.parse(localStorage.getItem("user"))?.isAdmin && (

                            <button
                            type="button"
                            className="ml-2 inline-flex items-center px-3 py-1.5 border border-transparent
                                                 text-sm leading-4 font-medium rounded-md shadow-sm
                                                 text-white bg-primary hover:opacity-95
                                                 bg-blue-600"
                            >
                            New Event
                            </button>
                            )}

                            
                        </div>
                    </div>
                        {/* profile / actions */}
                        <div>
                            {(() => {
                                if (!isToken) {
                                    return (
                                        <a
                                            href="/login"
                                            className="text-sm font-medium px-2 py-1 rounded-md text-foreground"
                                        >
                                            Log In
                                        </a>
                                    );
                                }
                                return (
                                    <div className="flex items-center space-x-2">
                                        <a
                                            href="/profile"
                                            className="text-sm font-medium px-2 py-1 rounded-md text-foreground"
                                        >
                                            My Profile
                                        </a>

                                        
                                        {/* {user?.isAdmin && (
                                            <a
                                                href="/new"
                                                className="ml-2 inline-flex items-center px-3 py-1.5 border border-transparent
                                                                     text-sm leading-4 font-medium rounded-md shadow-sm
                                                                     text-white bg-primary hover:opacity-95 bg-blue-600"
                                            >
                                                New Event
                                            </a>
                                        )} */}

                                    </div>

                                    
                                );
                            })()}
                        </div>
                        </div>
                    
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
                                /* X icon */
                                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            ) : (
                                /* Hamburger icon */
                                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            )}
                        </button>
                    </div>
                </div>

            {/* Mobile menu */}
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
                        <a
                            href="/profile"
                            className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50"
                        >
                            My Profile
                        </a>
                        <a
                            href="/new"
                            className="block w-full text-center px-3 py-2 rounded-md text-base font-medium
                                                 bg-primary text-white hover:opacity-95 bg-blue-600"
                        >
                            New Event
                        </a>
                    </div>
                </div>
            )}
        </nav>
    );
}