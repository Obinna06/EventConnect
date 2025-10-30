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

exports.getAllData = async (_req, res) => {
  return res.status(200).json([
    { id: '1', title: 'Welcome!', description: 'You are logged in.' },
   
  ]);
};

exports.getDataById = async (req, res) => {
     const { id } = req.params;
  return res.status(200).json({ id, title: `Item ${id}`, description: 'Details for this item.' });
};