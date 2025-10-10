const Data = require('../models/data');

exports.getAllData = async (req, res) => {
    try {
        const events = await Data.aggregate([
            {
                $lookup: {
                    from: "clubs", 
                    localField: "clubId",
                    foreignField: "_id",
                    as: "club"// this will add a "club" field to each event containing the matched club document
                }
            },
            {
                $unwind: {
                    path: "$club",
                    preserveNullAndEmptyArrays: true // in case no club is found
                }
            }
        ]);
        
        res.status(200).json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}


exports.getDataById = async (req, res) => {
};