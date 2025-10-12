import {useState , useEffect} from "react";
import Square from "../components/Square";
import SquareHolder from "../components/SquareHolder";
import SearchFilter from "../components/SearchFilter";

function Dashboard() {

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    /**
     * Fetch all events (default view)
     */
    const fetchAllData = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('http://localhost:5000/api/data');
            const result = await response.json();
            setData(result);
        } catch (error) {
            console.error('FETCH ERRORR ', error);
            setError('Failed to fetch data');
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
            // Build query string from searchParams object
            const queryParams = new URLSearchParams();

            //Only add non-empty parameters
            Object.keys(searchParams).forEach(key => {
                if (searchParams[key]) {
                    queryParams.append(key, searchParams[key]);
                }
            });

            const queryString = queryParams.toString();
            const url = queryString ? `http://localhost:5000/api/search?${queryString}` : 'http://localhost:5000/api/data';

            const response = await fetch(url);
            const result = await response.json();
            
            //Handle different response formats
            if (result.success) {
                setData(result.data);
            } else {
                setData(result);
            }
        } catch (error) {
            console.error('SEARCH ERROR ', error);
            setError('Failed to search events');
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

    return (
        <div style={{padding: '20px'}}>
            <h1>Event Dashboard</h1>

            {/* Search and Filter Component */}
            <SearchFilter onSearch={handleSearch} onReset={handleReset} />

            {/* Loading State */}
            {loading && <p>Loading events...</p>}

            {/* Error State */}
            {error && <p style={{color: 'red'}}>Error: {error}</p>}

            {/* Event Display */}
            {!loading && !error && data && data.length > 0 ? (
                <div>
                    <p style={{ marginBottom: '15px', color: '#666' }}>Showing {data.length} events{data.length !== 1 ? 's' : ''}</p>

                // This is where we will map through the data and create squares for each event
                // For now, i am simply printing the data to the console
                // it is another task to make it so the proper display shows up when clicked
                // To do this, i would advise getting the id of the event, and then using that to fetch the data for that event
                // I am currently printing that id to the console when clicked, so you can see how to do it
                // Ferdia

                    <SquareHolder tasks={data} onTaskClick={(data) => {
                    console.log('Task clicked:', data);
                    console.log('Task ID:', data._id);
                    console.log('Task name:', data.eventName);
                    }}
                    />
                </div>
            ) : (
                <p>No events found matching your criteria</p>
        )}  
        </div>
    );
}

export default Dashboard;

// I HAVE PUT THE CURRENT TASK SCHEMA BELOW, IT IS IN JSON FORMAT
// USE THE NAMES ON THE LEFT HAND SIDE TO GRAB THE DATA FROM AN OBJECT

// {
//     "_id":{"$oid":"68e7deb66c1c8cb3254a235c"},
//     "eventName":"DUMMY MEETING",
//     "date":"12/12/2025",
//     "startTime":"14:30:00",
//     "endTime":"16:00:00",
//     "RSVPNeeded":true,
//     "location":"TSI 1",
//     "description":"DUMMY TEXT",
//     "tags":["commuter","stem","sport"],
//     "createdBy":{"$oid":"6712345678901234567890ab"},
//     "muLifeLink":"https://mulife.ie"
//     "clubId": {"$oid":"68e8ee4fcb948e0ad9fd4120"} //THIS LINKS TO SEPERATE MONGODB DATABASE FOR CLUBS
// }

// each lookup will take the clubId from the event and match it to the _id in the clubs collection
// then it will add a "club" field to the event containing the matched club document
// so you can access the club data like event.club.name, event.club.description, etc.