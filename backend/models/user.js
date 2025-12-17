const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  isAdmin: {
    type: Boolean,
    default: false,
  },
  adminOf: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'Society',
    default: [],
  },
  memberOf: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'Society',
    default: [],
  },
  favoritedEvents: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'Event',
    default: [],
  },

  resetPasswordToken: {
    type: String,
  },
  resetPasswordExpires: {
    type: Date,
  },

}, {
  timestamps: true,
});

module.exports = mongoose.model('User', userSchema);
