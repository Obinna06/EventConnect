import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import SquareHolder from "../components/SquareHolder";

//6712345678901234567890cd rhis should return cs soc


export default function ClubInfo() {
    const { id } = useParams();
    const [club, setClub] = useState(null);
    const [clubEvents, setClubEvents] = useState([]);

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

            try{
                const clubEventsRes = await fetch(`http://localhost:5000/api/search/events/${id}`);
                if (!clubEventsRes.ok) throw new Error(`Failed to fetch (${clubEventsRes.status})`);
                const clubEventsData = await clubEventsRes.json();
                setClubEvents(clubEventsData.data);
                
            }catch(err){
                console.error('Error fetching club events:', err);
            }
        })();
    }, [id]);

{/* {
  "_id": "6712345678901234567890cd",
  "name": "Computer Science Society",
  "description": "...",
  "logo": "ADD LATER"
} */}       

    return (
        <>
            <Navbar />
            <main className="max-w-4xl mx-auto px-4 py-8">
                <p className="text-sm text-gray-700">id: {id}</p>
                <pre className="mt-4 bg-gray-100 p-4 rounded text-sm overflow-auto">

            
                    <div className="bg-card  p-4 rounded-lg border border-gray-200/40 dark:border-gray-700/30 w-full h-full  flex flex-col items-center gap-4"> 
                        {club ? 
                        <>
                        <h3 className="text-lg ">{club.name}</h3>
                        <h3 className="text-lg "> Description: {club.description}</h3>
                        </>
                        : 'Loading...'
                        }
                    </div>

                    <SquareHolder tasks = {clubEvents} />

                </pre>
            </main>
        </>
    );
}