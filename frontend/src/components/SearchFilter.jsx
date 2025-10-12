import { useState, useEffect } from 'react';
import './SearchFilter.css';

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

    /**
     * Fetch available tags and clubs on component mount
     * These are used to populate filter dropdowns
     */
    useEffect(() => {
        fetchTags();
        fetchClubs();
    }, []);

    /**
     * Fetch all uniqure tags from API
     */
    const fetchTags = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/search/tags');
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
            const response = await fetch('http://localhost:5000/api/search/clubs');
            const result = await response.json();
            if (result.success) {
                setAvailableClubs(result.data);
            }
        } catch (error) {
            console.error('Error fetching clubs:', error);
        }
    };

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

}
