const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  demo: String,
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);