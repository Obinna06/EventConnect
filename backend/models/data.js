const mongoose = require('mongoose');

const dataSchema = new mongoose.Schema({
  eventName: {
    type: String,
    required: true,
  },
  date: {
    type: String,
    required: true,
  },
  startTime: {
    type: String,
    required: true,
  },
  endTime: {
    type: String,
    required: true,
  },
  RSVPNeeded: {
    type: Boolean,
    default: false,
  },
  location: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  tags: {
    type: [String],
    default: [],
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  muLifeLink: {
    type: String,
  },
  clubId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'club',
    required: true,
  },
  image: {
    type: String,
    default: 'ADD LATER',
  }
}, {
  timestamps: true, // Adds createdAt and updatedAt
});
// this is just a demo schema, change it to whatever you want

module.exports = mongoose.model('Data', dataSchema); 