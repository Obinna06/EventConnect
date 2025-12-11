const Society = require("../models/society");

exports.listSocieties = async (_req, res, next) => {
  try {
    const societies = await Society.find()
    .select("_id name")
    .sort({ name: 1 });
    
    return res.json(societies);
  } catch (err) {
    return next(err);
  }
};
