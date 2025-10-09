import {useState , useEffect} from "react";
import Square from "../components/Square";
function Dashboard() {

    const [data, setData] = useState(null);

    const fetchData = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/data');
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
            <h1>Dashboard</h1>
            {data ? (
                <ul>
                    {data.map((item) => (
                        <li key={item._id}>
                            <Square obj={item} />
                        </li>
                    ))}
                </ul>
            ) : (
                <p>Loading data...</p>
            )}
        </div>
    );
}

export default Dashboard;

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
// }