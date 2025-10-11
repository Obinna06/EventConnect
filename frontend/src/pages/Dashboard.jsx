import {useState , useEffect} from "react";
import Square from "../components/Square";
import SquareHolder from "../components/SquareHolder";
const  API_URL = import.meta.env.VITE_API_URL;

function Dashboard() {

    const [data, setData] = useState(null);
    const fetchString = `${API_URL}/api/data`;
    console.log('Fetch String: ', fetchString);
    const fetchData = async () => {
        try {
            const response = await fetch(fetchString);
            const result = await response.json();
            setData(result);
        } catch (error) {
            console.error('FETCH ERRORR ', error);
        }
    };

    useEffect(() => {
        fetchData();
    }   , []);

    return (
        <div>
            {data ? (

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
                }}/>

            ) : (
                <p>Loading data...</p>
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