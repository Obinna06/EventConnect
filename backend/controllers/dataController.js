// backend/controllers/dataController.js
const mongoose = require('mongoose');
const Data = require('../models/data');
const User = require('../models/user');
const { s3Client, BUCKET, REGION } = require('../config/spaces');
const { PutObjectCommand } = require('@aws-sdk/client-s3');

// GET all events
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

// GET a single event by ID (with club lookup)
exports.getDataById = async (req, res) => {
  try {
    const [event] = await Data.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(req.params.id) },
      },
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

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    return res.status(200).json(event);
  } catch (error) {
    console.error('getDataById error:', error);
    return res.status(500).json({ message: error.message });
  }
};

// UPDATE an existing event (secured by roles)
exports.updateData = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const event = await Data.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const user = req.user;

    // CHANGED: use isSuperAdmin + isAdmin + adminOf
    const isSuperAdmin = !!user.isSuperAdmin;                 // NEW
    const isClubAdmin = !!user.isAdmin;                       // NEW

    const eventClubId = event.clubId ? event.clubId.toString() : null;
    const adminOfClubs = Array.isArray(user.adminOf)
      ? user.adminOf.map((c) => c.toString())
      : [];

    const isClubAdminForThisEvent =
      isClubAdmin && eventClubId && adminOfClubs.includes(eventClubId); // CHANGED

    const canEdit = isSuperAdmin || isClubAdminForThisEvent;            // CHANGED

    if (!canEdit) {
      return res
        .status(403)
        .json({ message: 'You are not allowed to edit this event' });
    }

    Object.assign(event, req.body);
    const updatedEvent = await event.save();

    return res.status(200).json(updatedEvent);
  } catch (error) {
    console.error('updateData error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Upload to DigitalOcean Spaces and return a public URL
exports.generatePresignUrl = async (req, res) => {
  console.log('presign hit');
  try {
    const file = req.file;
    const filename = `${Date.now()}-${file.originalname}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET,
      Key: filename,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: 'public-read',
    });

    await s3Client.send(command);

    const publicUrl = `https://${BUCKET}.${REGION}.digitaloceanspaces.com/${filename}`;
    res.json({ publicUrl });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ message: 'Upload failed' });
  }
};

// Simple event creation (unchanged)
exports.createData = async (req, res) => {
  try {
    const newEvent = await Data.create(req.body);
    res.status(201).json({ success: true, data: newEvent });
  } catch (err) {
    console.error('createData error:', err);
    res
      .status(500)
      .json({ success: false, error: 'Failed to create event' });
  }
};

// Legacy AddEvent (unchanged)
exports.AddEvent = async (req, res) => {
  try {
    const {
      eventName,
      date,
      startTime,
      endTime,
      location,
      description,
      RSVPNeeded = false,
      tags = [],
      muLifeLink = '',
    } = req.body;

    if (!eventName || !date || !startTime || !endTime || !location || !description) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const fallbackId = new mongoose.Types.ObjectId();

    const doc = await Data.add({
      eventName,
      date,
      startTime,
      endTime,
      RSVPNeeded: !!RSVPNeeded,
      location,
      description,
      tags: Array.isArray(tags) ? tags : [],
      muLifeLink,
      addedBy: fallbackId,
      lastUpdatedBy: fallbackId,
      clubId: fallbackId,
    });

    return res.status(201).json(doc);
  } catch (err) {
    console.error('AddEvent error:', err);
    return res.status(500).json({ message: err.message });
  }
};

// DELETE an event (secured by roles)
exports.deleteData = async (req, res) => {
  try {
    const { id } = req.params;
    if (!req.user) return res.status(401).json({ message: 'Not authenticated' });

    // validate id
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event id' });
    }

    const event = await Data.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const user = req.user;
    const isSuperAdmin = !!user.isSuperAdmin;
    const isClubAdmin = !!user.isAdmin;

    const eventClubId = event.clubId ? String(event.clubId) : null;
    const adminOfClubs = Array.isArray(user.adminOf)
      ? user.adminOf.map((c) => String(c))
      : [];

    const isClubAdminForThisEvent =
      isClubAdmin && eventClubId && adminOfClubs.includes(eventClubId);

    const canDelete = isSuperAdmin || isClubAdminForThisEvent;

    if (!canDelete) {
      return res.status(403).json({ message: 'You are not allowed to delete this event' });
    }

    // perform delete
    await Data.findByIdAndDelete(id);

    // cleanup: remove references from users' favoritedEvents
    try {
      const eventObjId = mongoose.Types.ObjectId.isValid(id) ? new mongoose.Types.ObjectId(id) : id;
      await User.updateMany(
        { favoritedEvents: eventObjId },
        { $pull: { favoritedEvents: eventObjId } }
      );
    } catch (cleanupErr) {
      // non-fatal: log and continue
      console.warn('Failed to cleanup favorites for deleted event', cleanupErr);
    }

    return res.status(200).json({ success: true, message: 'Event deleted' });
  } catch (error) {
    console.error('deleteData error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};
