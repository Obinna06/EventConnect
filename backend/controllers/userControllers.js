// backend/controllers/userControllers.js
const User = require("../models/user");

exports.getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select("-password");
    if (!user) return res.status(404).json({ error: "User not found." });
    return res.json(user);
  } catch (err) {
    return next(err);
  }
};

exports.updateUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, studentId, course, year } = req.body;

    const updated = await User.findByIdAndUpdate(
      id,
      { name, studentId, course, year },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updated) return res.status(404).json({ error: "User not found." });
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const id = req.user.sub;
    const user = await User.findById(id).select("-password");
    if (!user) return res.status(404).json({ error: "User not found." });
    return res.json(user);
  } catch (err) {
    return next(err);
  }
};

exports.updateMe = async (req, res, next) => {
  try {
    const id = req.user.sub;
    const { name, studentId, course, year, memberships } = req.body;

    const patch = { name, studentId, course, year };

    // only overwrite memberships if the frontend actually sent it
    if (Array.isArray(memberships)) {
      patch.memberships = memberships.map((m) => ({
        society: m.society,
        role: m.role || "Member",
      }));
    }

    const updated = await User.findByIdAndUpdate(id, patch, {
      new: true,
      runValidators: true,
    })
      .select("-password")
      .populate("memberships.society", "name");

    if (!updated) return res.status(404).json({ error: "User not found." });
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
};
