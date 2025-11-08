import { useState, useEffect, useRef } from 'react';
import './SearchFilter.css';
const  API_URL = import.meta.env.VITE_API_URL;

/**
 * SearchFilter Component
 * Provides search bar and filter options for events
 *
 * Properties:
 * ---onSearch: callback function that receives search/filter parameters
 * ---onReset: callback function to reset filters
 */



const SearchFilter = ({ onSearch, onReset }) => {
    //Search state
    const [keyword, setKeyword] = useState('');

    //Filter states
    const [selectedTags, setSelectedTags] = useState([]);
    const [selectedClub, setSelectedClub] = useState('');
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedLocation, setSelectedLocation] = useState('');
    const [rsvpFilter, setRsvpFilter] = useState('');

    //Available options fetched from backend API
    const [availableTags, setAvailableTags] = useState([]);
    const [availableClubs, setAvailableClubs] = useState([]);

    //UI state
    const [showFilters, setShowFilters] = useState(false);
    const [showTagMenu, setShowTagMenu] = useState(false);
    const [tagQuery, setTagQuery] = useState('');

    const tagMenuRef = useRef(null);

    /**
     * Fetch available tags and clubs on component mount
     * These are used to populate filter dropdowns
     */
    useEffect(() => {
        fetchTags();
        fetchClubs();
    }, []);

    /**
     * Close the tag dropdown when clicking outside of it
     */
    useEffect(() => {
        if (!showTagMenu) return;

        const handleClickOutside = (event) => {
            if (tagMenuRef.current && !tagMenuRef.current.contains(event.target)) {
                setShowTagMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showTagMenu]);

    /**
     * Fetch all uniqure tags from API
     */
    const fetchTags = async () => {
        try {
            const response = await fetch(`${API_URL}/api/search/tags`);
            const result = await response.json();
            if (result.success) {
                setAvailableTags(result.data);
            }
        } catch (error) {
            console.error('Error fetching tags:', error);
        }
    };

    /**
     * Fetch all clubs from API
     */
    const fetchClubs = async () => {
        try {
            const response = await fetch(`${API_URL}/api/search/clubs`);
            const result = await response.json();
            if (result.success) {
                setAvailableClubs(result.data);
            }
        } catch (error) {
            console.error('Error fetching clubs:', error);
        }
    };

    /**
     * Filter tags according to search query
     */
    const filteredTags = availableTags.filter(tag =>
        tag.toLowerCase().includes(tagQuery.toLowerCase())
    );

    /**
     * Handle tag selection/deselection
     */
    const handleTagToggle = (tag) => {
        setSelectedTags(prev =>
            prev.includes(tag)
                ? prev.filter(t => t !== tag) //Remove if already selected
                : [...prev, tag] //Add if not selected
        );
    };

    /**
     * Handle search button click
     * Builds search parameters and calls parent callback
     */
    const handleSearch = () => {
        const searchParams = {
            keyword: keyword.trim(),
            tags: selectedTags.join(','),
            clubName: selectedClub,
            date: selectedDate,
            location: selectedLocation,
            RSVPNeeded: rsvpFilter
        };

        //Call parent callback with search parameters
        onSearch(searchParams);
        setShowTagMenu(false);
    };

    /**
     * Reset all filters to default state
     */
    const handleReset = () => {
        setKeyword('');
        setSelectedTags([]);
        setSelectedClub('');
        setSelectedDate('');
        setSelectedLocation('');
        setRsvpFilter('');
        setTagQuery('');
        setShowTagMenu(false);
        onReset(); //Call parent reset callback
    };

    /**
     * Hnadle Enter key press in search input
     */
    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    return (
        <div className="search-filter-container " >
            {/* Search Bar Section */}
            <div className="search-bar-section">
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search by event name, description or club..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    onKeyPress={handleKeyPress}
                />
                <button className="search-button" onClick={handleSearch}>Search</button>
                <button
                    className="filter-toggle-button"
                    onClick={() => setShowFilters(!showFilters)}
                >
                    {showFilters ? 'Hide Filters' : 'Show Filters'}
                </button>
            </div>

            <div className="tag-quick-filter" ref={tagMenuRef}>
                <button
                    type="button"
                    className="tag-menu-toggle"
                    onClick={() => setShowTagMenu(prev => !prev)}
                >
                    <span>
                        {selectedTags.length > 0
                            ? `${selectedTags.length} tag${selectedTags.length > 1 ? 's' : ''} selected`
                            : 'Filter by tags'}
                    </span>
                    <span className="chevron">{showTagMenu ? '▲' : '▼'}</span>
                </button>

                {showTagMenu && (
                    <div className="tag-menu">
                        <input
                            type="text"
                            className="tag-search-input"
                            placeholder="Search tags..."
                            value={tagQuery}
                            onChange={(e) => setTagQuery(e.target.value)}
                        />

                        <div className="tag-list">
                            {filteredTags.length === 0 ? (
                                <p className="tag-empty-state">No tags match "{tagQuery}"</p>
                            ) : (
                                filteredTags.map(tag => (
                                    <label key={tag} className="tag-option">
                                        <input
                                            type="checkbox"
                                            checked={selectedTags.includes(tag)}
                                            onChange={() => handleTagToggle(tag)}
                                        />
                                        <span>{tag}</span>
                                    </label>
                                ))
                            )}
                        </div>

                        {selectedTags.length > 0 && (
                            <div className="selected-tags">
                                {selectedTags.map(tag => (
                                    <button
                                        key={tag}
                                        type="button"
                                        className="selected-tag-chip"
                                        onClick={() => handleTagToggle(tag)}
                                    >
                                        {tag}
                                        <span aria-hidden="true">×</span>
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className="tag-menu-actions">
                            <button
                                type="button"
                                className="tag-clear-button"
                                onClick={() => setSelectedTags([])}
                            >
                                Clear
                            </button>
                            <button
                                type="button"
                                className="tag-apply-button"
                                onClick={handleSearch}
                            >
                                Apply
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Advanced Filters Section */}
            {showFilters && (
                <div className="filters-section">
                    <h3>Advanced Filters</h3>

                    {/* Club Filter */}
                    <div className= "filter-group">
                        <label htmlFor="club-select">Club:</label>
                        <select
                            id="club-select"
                            className="filter-select"
                            value={selectedClub}
                            onChange={(e) => setSelectedClub(e.target.value)}
                        >
                            <option value="">All Clubs</option>
                            {availableClubs.map(club => (
                                <option key={club._id} value={club.name}>{club.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Date Filter */}
                    <div className="filter-group">
                        <label htmlFor="date-input">Date:</label>
                        <input
                            id="date-input"
                            type="text"
                            className="filter-input"
                            placeholder="DD/MM/YYYY"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                        />
                    </div>

                    {/* Location Filter */}
                    <div className="filter-group">
                        <label htmlFor="location-input">Location:</label>
                        <input
                            id="location-input"
                            type="text"
                            className="filter-input"
                            placeholder="Enter location..."
                            value={selectedLocation}
                            onChange={(e) => setSelectedLocation(e.target.value)}
                        />
                    </div>

                    {/* RSVP Filter */}
                    <div className="filter-group">
                        <label htmlFor="rsvp-select">RSVP Required:</label>
                        <select
                            id="rsvp-select"
                            className="filter-select"
                            value={rsvpFilter}
                            onChange={(e) => setRsvpFilter(e.target.value)}
                        >
                            <option value="">All</option>
                            <option value="true">Yes</option>
                            <option value="false">No</option>
                        </select>
                    </div>

                    {/* Action Buttons */}
                    <div className="filter-actions">
                        <button className="apply-button" onClick={handleSearch}>Apply Filters</button>
                        <button className="reset-button" onClick={handleReset}>Reset All</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SearchFilter;
