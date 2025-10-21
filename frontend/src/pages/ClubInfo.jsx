import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";

//6712345678901234567890cd rhis should return cs soc


export default function ClubInfo() {
    const { id } = useParams();
    const [club, setClub] = useState(null);

    useEffect(() => {
        if (!id) return;

        (async () => {
            try {
                const res = await fetch(`http://localhost:5000/api/search/clubs/${id}`);
                if (!res.ok) throw new Error(`Failed to fetch (${res.status})`);
                const data = await res.json();
                setClub(data.data);
            } catch (err) {
                console.error('Error fetching club info:', err);
            } 
        })();
    }, [id]);


    return (
        <>
            <Navbar />
            <main className="max-w-4xl mx-auto px-4 py-8">
                <p className="text-sm text-gray-700">id: {id}</p>
                <pre className="mt-4 bg-gray-100 p-4 rounded text-sm overflow-auto">
                    {club ? JSON.stringify(club, null, 2) : "null"}
                </pre>
            </main>
        </>
    );
}