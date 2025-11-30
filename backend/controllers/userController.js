const User = require('../models/user');
const mongoose = require('mongoose');

exports.updateFavorites = async (req, res) => {
  try {
    const { eventId, action } = req.body;
    if (!eventId || !['add', 'remove'].includes(action)) {
      return res.status(400).json({ error: 'eventId and action ("add" or "remove") are required' });
    }

    const uid = req.user && req.user._id;
    if (!uid) return res.status(401).json({ error: 'Unauthorized' });

    // Build atomic update
    const update = action === 'add'
      ? { $addToSet: { favoritedEvents: mongoose.Types.ObjectId(eventId) } }
      : { $pull: { favoritedEvents: mongoose.Types.ObjectId(eventId) } };

    const user = await User.findByIdAndUpdate(uid, update, { new: true }).select('-password -passwordHash');
    if (!user) return res.status(404).json({ error: 'User not found' });

    return res.json({ success: true, user });
  } catch (err) {
    console.error('/api/user/favorites error', err);
    return res.status(500).json({ error: 'Server error' });
  }
};