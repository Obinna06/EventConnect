import React from 'react';
import { /* other imports */ } from 'react';
// add this import:
import { useNavigate } from 'react-router-dom';
// ...existing code...

function Navbar(props) {
    // ...existing code...
    const navigate = useNavigate(); // added

    // ...existing code...
    return (
        // ...existing code...
        <nav>
            {/* ...existing code... */}

            {/* keep appearance exactly the same; just add onClick */}
            {isAdmin && (
                // ...existing code...
                <button
                    className="your-add-button-class" // ...existing code...
                    onClick={() => navigate('/add')}   // added handler only
                >
                    {/* ...existing code... */}
                    Add Event
                </button>
                // ...existing code...
            )}

            {/* ...existing code... */}
        </nav>
    );
}
// ...existing code...
export default Navbar;