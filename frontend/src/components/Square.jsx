function square({ obj }) {
    return (
        <div className="square-card">
            <h3>EVENT</h3>
            <h3>{obj.eventName}</h3>
            <p>Date: {obj.date}</p>
            <p>Location: {obj.location}</p>
        </div>
    );
}

export default square;