import {useState , useEffect} from "react";
import Square from "../components/Square";
import SquareHolder from "../components/SquareHolder";
import { useNavigate } from "react-router-dom";

function Dashboard() {

    const [data, setData] = useState(null);

    const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/data");
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error("FETCH ERROR ", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // NEW: open the editor for the clicked event
  const handleTaskClick = (eventData) => {
    navigate(`/edit/${eventData._id}`);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Event Dashboard</h2>
      {data ? (
        <SquareHolder tasks={data} onTaskClick={handleTaskClick} />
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