const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
name: { type: String, default: "" },
studentId: { type: String, default: "" },
course: { type: String, default: "" },
year: { type: String, default: "" },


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

  memberships:{
    type:[
      {
        society:{
          type: mongoose.Schema.Types.ObjectId,
          ref: "Society",
          required: true,
        },
        role:{
          type: String,
          default: "Member",
          enum: ["Member", "Secretary", "Treasurer", "Chairperson", "Vice Chair"],
        },
      },
    ],
    default: [],
  },
  
  favoritedEvents: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'Event',
    default: [],
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('User', userSchema);