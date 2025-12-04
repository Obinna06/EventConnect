// backend/controllers/clubController.js
const User = require('../models/user');
const Club = require('../models/club');

// ⭐ Add Admin to Club
exports.addAdminToClub = async (req, res) => {
  try {
    const { userEmail, clubId } = req.body;

    if (!req.user?.isSuperAdmin)
      return res.status(403).json({ error: "Unauthorized" });

    if (!userEmail || !clubId)
      return res.status(400).json({ error: "Missing fields" });

    const user = await User.findOne({ email: userEmail.toLowerCase().trim() });
    if (!user) return res.status(404).json({ error: "User not found" });

    const club = await Club.findById(clubId);
    if (!club) return res.status(404).json({ error: "Club not found" });

    if (!user.adminOf.includes(club._id)) {
      user.adminOf.push(club._id);
      await user.save();
    }

    if (!club.admins.includes(user._id)) {
      club.admins.push(user._id);
      await club.save();
    }

    res.json({ success: true, message: `${user.email} is now an admin of ${club.name}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// ⭐ Get all admins of a club
exports.getClubAdmins = async (req, res) => {
  try {
    const { clubId } = req.params;
    const club = await Club.findById(clubId).populate('admins', 'email');
    if (!club) return res.status(404).json({ error: "Club not found" });

    res.json({ success: true, admins: club.admins });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// ⭐ Remove Admin
exports.removeAdminFromClub = async (req, res) => {
  try {
    if (!req.user?.isSuperAdmin)
      return res.status(403).json({ error: "Unauthorized" });

    const { userId, clubId } = req.body;

    await Club.updateOne({ _id: clubId }, { $pull: { admins: userId } });
    await User.updateOne({ _id: userId }, { $pull: { adminOf: clubId } });

    res.json({ success: true, message: "Admin removed" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// ⭐ Get All Users (for super admin dropdown)
exports.getAllUsers = async (req, res) => {
  try {
    if (!req.user?.isSuperAdmin)
      return res.status(403).json({ error: "Unauthorized" });

    const users = await User.find({}, "email");
    res.json({ success: true, users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};
