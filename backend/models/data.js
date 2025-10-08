const mongoose = require('mongoose');

const dataSchema = new mongoose.Schema({
  demo: String,

}, { timestamps: true });

// this is just a demo schema, change it to whatever you want

module.exports = mongoose.model('Data', dataSchema); 