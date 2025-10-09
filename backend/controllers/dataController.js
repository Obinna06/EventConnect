const Data = require('../models/data');

exports.getAllData = async (req, res) => {
    // want to retrive all event data from the mongodb
try {
    const events = await Data.find();
    res.status(200).json(events);
} catch (error) {
    res.status(500).json({ message: error.message });
}

};

exports.getDataById = async (req, res) => {
};

// i will probably implement these 2 - Ferdia