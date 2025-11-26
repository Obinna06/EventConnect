import './Square.css';
import { useNavigate } from 'react-router-dom';
import TagPill from './TagPill';
import parseDay from '../utils/dayParser';
import parseTime from '../utils/timeParser';
import '../index.css'; // use project-wide Tailwind/custom styles
import ImageHolder from './imageHolder';

const Square = ({ obj }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    // Ensure obj exists and has an ID
    if (!obj) return;
    navigate(`/event/${obj._id || obj.id}`);
  };

  if (!obj) return null; // avoid rendering if no data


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

const Square = ({ obj = {}, onClick = () => {} }) => {
    const {
        eventName = 'Untitled Event',
        date = 'TBD',
        startTime = '',
        endTime = '',
        location = 'TBD',
        club = {},
    } = obj;

    const clubName = club?.name || club?.clubName || 'Unknown Club';

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={onClick}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onClick(e);
            }}
            className="cursor-pointer w-full"
        >
            <div className="bg-card card-hover p-4 rounded-lg border border-gray-200/40 dark:border-gray-700/30 w-full h-full animate-fade-in flex flex-col items-center gap-4"> 
                
                {/* <ImageHolder src = {} alt="event" size={150} style={{ objectFit: 'contain' }} /> */}
                {/* When integrating with real data, replace the src prop above with something like: src={obj.imageUrl} */}
                <ImageHolder  alt="event" size={150} style={{ objectFit: 'contain' }} />

                <div className="square-content text-center">
                <style>{`
                    /* enforce uniform card content size; responsive fallback on small screens */
                    .square-content {
                        width: 15rem; /* fixed width for uniform squares */
                        min-height: 9rem; /* ensure consistent height */
                        display: flex;
                        flex-direction: column;
                        justify-content: center;
                        align-items: center;
                        gap: 0.rem;
                    }
                    @media (max-width: 640px) {
                        .square-content { width: 100%; }
                    }
                `}</style>
                    <h3 className="text-lg font-semibold text-foreground">{eventName}</h3>
                    <h4 className="text-sm text-gray-500">{clubName}</h4>

                    <p className="text-sm text-foreground"><span className="font-medium text-foreground">{parseDay(date)}</span></p>
                    
                    <p className="text-sm text-foreground">Date: <span className="font-medium text-foreground">{date}</span></p>
                    <p className="text-sm text-foreground">
                        Time: <span className="font-medium text-foreground">{parseTime(startTime)}{parseTime(startTime) && parseTime(endTime) ? ` - ${parseTime(endTime)}` : ''}</span>
                    </p>
                    <p className="text-sm text-foreground">Location: <span className="font-medium text-foreground">{location}</span></p>

                </div>
            

            {Array.isArray(obj.tags) && obj.tags.length > 0 && (
                    <div className="tags-container mt-2 flex flex-wrap gap-2">
                        {obj.tags.map((tag, i) => (
                            <TagPill key={i} tag={tag} />
                        ))}
                    </div>
                )} </div>
        
            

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
