const jwt = require('jsonwebtoken');
const User = require('../models/user');

async function adminClubs(req, res) {
  try {
    // accept Authorization header or cookie
    const authHeader = req.headers.authorization;
    const tokenFromHeader = authHeader ? (authHeader.split(' ')[1]) : null;
    const token = tokenFromHeader || (req.cookies && req.cookies.token);
    if (!token) return res.status(401).json({ error: 'No token provided' });

    let payload;
    try {
      payload = jwt.verify(token, (process.env.JWT_SECRET || 'devsecret').trim());
    } catch (err) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const userId = payload.userId || payload.user || payload.id;
    if (!userId) return res.status(400).json({ error: 'Invalid token payload' });

    const user = await User.findById(userId).lean();
    if (!user) return res.status(404).json({ error: 'User not found' });

    // gather candidate fields that might contain club ids
    const candidateFields = [
      'clubIds',
      'clubs',
      'adminClubs',
      'adminOf',
      'managedClubs',
      'organisations',
      'organisationIds',
      'organisationIds',
      'clubsManaged',
      'clubId' // single id
    ];

    const ids = new Set();

    candidateFields.forEach((f) => {
      const v = user[f];
      if (!v) return;
      if (Array.isArray(v)) {
        v.forEach((x) => { if (x) ids.add(String(x)); });
      } else if (typeof v === 'string' || typeof v === 'number') {
        ids.add(String(v));
      } else if (v && v._id) {
        ids.add(String(v._id));
      }
    });

    const idsArr = Array.from(ids);
    if (idsArr.length === 0) {
      return res.json({ clubs: [] });
    }

    // try to load Club model and lookup names
    let Club;
    try {
      Club = require('../models/club');
    } catch (e) {
      // model not found
      console.error('Club model not found:', e.message);
      return res.status(500).json({ error: 'Club model missing on server' });
    }

    const clubs = await Club.find({ _id: { $in: idsArr } })
      .select('_id name title displayName shortName')
      .lean();

    const out = clubs.map((c) => ({
      _id: c._id,
      name: c.name || c.title || c.displayName || c.shortName || String(c._id)
    }));

    return res.json({ clubs: out });
  } catch (err) {
    console.error('/api/clubs/admin error', err);
    return res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { adminClubs };