const Data = require('../models/data');
const Club = require('../models/club');

/**
 * Sarch and Filter Events
 * Supports multiple filter criterias:
 * -----Keyword: seraches in event name, description, and club name
 * -----tags: filters by tags (can be multiple, comma-separated)
 * -----clubName: filters by specific club name
 * -----date: filters by specific date (MM/DD/YYYY format)
 * -----startTime: filters events starting at or after this time
 * -----endTime: filters events ending at or before this time
 * -----location: searches in location field
 * -----RSVPNeeded: filters by RSVP requirment (true/false)
 * 
 * Example: GET /api/search?keyword=meeting&tags=stem,sport&date=12/12/2025
 */
