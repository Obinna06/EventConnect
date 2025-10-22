import './Square.css';
import { useNavigate } from 'react-router-dom';

const Square = ({ obj }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    // Ensure obj exists and has an ID
    if (!obj) return;
    navigate(`/event/${obj._id || obj.id}`);
  };

  if (!obj) return null; // avoid rendering if no data

  return (
    <div onClick={handleClick} style={{ cursor: 'pointer' }}>
      <div className="square">
        <div className="square-content">
          <h3>{obj.eventName}</h3>
          {obj.club && obj.club.name && <h4>{obj.club.name}</h4>}
          <p>Date: {obj.date}</p>
          <p>Time: {obj.startTime} - {obj.endTime}</p>
          <p>Location: {obj.location}</p>
        </div>
      </div>
    </div>
  );
};

export default Square;
