import TagPill from './TagPill';
import parseDay from '../utils/dayParser';
import parseTime from '../utils/timeParser';
import reactLogo from '../assets/react.svg';
import '../index.css'; // use project-wide Tailwind/custom styles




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
                <img src={reactLogo} alt="event" className="w-70 h-30 object-contain" />
                <div className="square-content text-center">
                    <h3 className="text-lg font-semibold">{eventName}</h3>
                    <h4 className="text-sm text-gray-500">{clubName}</h4>

                    <p className="text-sm"><span className="font-medium">{parseDay(date)}</span></p>
                    
                    <p className="text-sm">Date: <span className="font-medium">{date}</span></p>
                    <p className="text-sm">
                        Time: <span className="font-medium">{parseTime(startTime)}{parseTime(startTime) && parseTime(endTime) ? ` - ${parseTime(endTime)}` : ''}</span>
                    </p>
                    <p className="text-sm">Location: <span className="font-medium">{location}</span></p>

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