import './Square.css';
import parseDay from '../utils/dayParser';
import parseTime from '../utils/timeParser';

const Square = ({ obj, onClick }) => {
  return (
    console.log(obj),
    <div  onClick={onClick} style={{ cursor: 'pointer' }}>
        <div className="square">
            <div className = "square-content">
                <h3>{obj.eventName}</h3>
                <h4>{obj.club.name}</h4>
                <p>Date: {parseDay(obj.date)}</p>
                <p>Time: {parseTime(obj.startTime)} - {parseTime(obj.endTime)}</p>
                <p>Location: {obj.location}</p>
            </div>
        </div>
    </div>
  );
};

export default Square;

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