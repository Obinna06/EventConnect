// backend/controllers/dataController.js
const Data = require('../models/data');

/**
 * GET all events
 * Includes club data via $lookup
 */
exports.getAllData = async (req, res) => {
  try {
    const events = await Data.aggregate([
      {
        $lookup: {
          from: 'clubs',
          localField: 'clubId',
          foreignField: '_id',
          as: 'club',
        },
      },
      {
        $unwind: {
          path: '$club',
          preserveNullAndEmptyArrays: true,
        },
      },
    ]);

    res.status(200).json(events);
  } catch (error) {
    console.error('getAllData error:', error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET a single event by ID
 */
exports.getDataById = async (req, res) => {
  try {
    const event = await Data.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.status(200).json(event);
  } catch (error) {
    console.error('getDataById error:', error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * CREATE a new event
 * Only allowed if:
 *  - user isAdmin
 *  - req.body.clubId is in user.adminOf
 */
exports.createData = async (req, res) => {
  try {
    const user = req.user;

    if (!user || !user.isAdmin) {
      return res.status(403).json({ message: 'Only admins can create events' });
    }

    const { clubId } = req.body;
    if (!clubId) {
      return res.status(400).json({ message: 'clubId is required' });
    }

    const isAdminOfClub = user.adminOf.some(
      (id) => id.toString() === clubId.toString()
    );
    if (!isAdminOfClub) {
      return res.status(403).json({
        message: 'You are not an admin of this club, cannot create events',
      });
    }

    const newEvent = await Data.create({
      ...req.body,
      createdBy: user._id,
    });

    res.status(201).json(newEvent);
  } catch (error) {
    console.error('createData error:', error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * UPDATE an existing event
 * Only allowed if:
 *  - user isAdmin
 *  - event.clubId is in user.adminOf
 */
exports.updateData = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Data.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const user = req.user;
    if (!user || !user.isAdmin) {
      return res.status(403).json({ message: 'Only admins can edit events' });
    }

    const isAdminOfClub = user.adminOf.some(
      (clubId) => clubId.toString() === event.clubId.toString()
    );
    if (!isAdminOfClub) {
      return res.status(403).json({
        message:
          'You are not an admin of this club, so you cannot edit this event',
      });
    }

    const updatedEvent = await Data.findByIdAndUpdate(id, req.body, {
      new: true,
    });

    res.status(200).json(updatedEvent);
  } catch (error) {
    console.error('updateData error:', error);
    res.status(500).json({ message: error.message });
  }
};
