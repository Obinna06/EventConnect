import './Square.css';


const Square = ({ obj, onClick }) => {
  return (
    console.log(obj),
    <div  onClick={onClick} style={{ cursor: 'pointer' }}>
        <div className="square">
            <div className = "square-content">
                <h3>{obj.eventName}</h3>
                <h4>{obj.club.name}</h4>
                <p>Date: {obj.date}</p>
                <p>Time: {obj.startTime} - {obj.endTime}</p>
                <p>Location: {obj.location}</p>
                
            </div>
        </div>
    </div>
  );
};

export default Square;