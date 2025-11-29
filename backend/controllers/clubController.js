const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/user');

async function adminClubs(req, res) {
  try {
    console.log('[clubs.adminClubs] request from', req.ip, 'headers:', { auth: !!req.headers.authorization });
    // accept Authorization header or cookie
    const authHeader = req.headers.authorization;
    const tokenFromHeader = authHeader ? (authHeader.split(' ')[1]) : null;
    const token = tokenFromHeader || (req.cookies && req.cookies.token);
    if (!token) {
      console.log('[clubs.adminClubs] no token provided');
      return res.status(401).json({ error: 'No token provided' });
    }
    console.log('[clubs.adminClubs] token present (len):', token.length);
    let payload;
    try {
      payload = jwt.verify(token, (process.env.JWT_SECRET || 'devsecret').trim());
    } catch (err) {
      console.log('[clubs.adminClubs] token verify failed:', err.message);
      return res.status(401).json({ error: 'Invalid token' });
    }
    console.log('[clubs.adminClubs] token payload:', payload);
    const userId = payload.userId || payload.user || payload.id;
    if (!userId) {
      console.log('[clubs.adminClubs] no userId in token payload');
      return res.status(400).json({ error: 'Invalid token payload' });
    }

    const user = await User.findById(userId).lean();
    console.log('[clubs.adminClubs] found user:', !!user, user ? user._id : null);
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
    console.log('[clubs.adminClubs] resolved club ids:', idsArr);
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

// POST /api/clubs/:id/join
async function joinClub(req, res) {
  try {
    console.log('[clubs.joinClub] called, params:', req.params, 'from', req.ip);
    const clubIdRaw = req.params.id;
    if (!clubIdRaw) {
      console.log('[clubs.joinClub] missing clubId in params');
      return res.status(400).json({ error: 'Missing club id' });
    }
    const clubId = (mongoose.Types.ObjectId.isValid(clubIdRaw) ? new mongoose.Types.ObjectId(clubIdRaw) : clubIdRaw);

    const authHeader = req.headers.authorization;
    const tokenFromHeader = authHeader ? authHeader.split(' ')[1] : null;
    const token = tokenFromHeader || (req.cookies && req.cookies.token);
    if (!token) {
      console.log('[clubs.joinClub] no token provided');
      return res.status(401).json({ error: 'No token provided' });
    }

    let payload;
    try { payload = jwt.verify(token, (process.env.JWT_SECRET || 'devsecret').trim()); }
    catch (err) {
      console.log('[clubs.joinClub] token verify failed:', err.message);
      return res.status(401).json({ error: 'Invalid token' });
    }

    const userId = payload.userId || payload.user || payload.id;
    console.log('[clubs.joinClub] token payload userId:', userId);
    if (!userId) return res.status(400).json({ error: 'Invalid token payload' });

    // add clubId to the user's memberOf array (and keep adminOf untouched)
    const update = await User.findByIdAndUpdate(
      userId,
      { $addToSet: { memberOf: clubId } },
      { new: true, select: '-password' }
    ).lean();

    console.log('[clubs.joinClub] user update result:', !!update, update ? { _id: update._id, memberOfLen: (update.memberOf||[]).length } : null);
    if (!update) return res.status(404).json({ error: 'User not found' });

    // optionally update Club model members if present
    let Club;
    try { Club = require('../models/club'); } catch (e) { Club = null; }
    if (Club) {
      try {
        const clubUpdate = await Club.findByIdAndUpdate(
          clubId,
          { $addToSet: { members: userId }, $inc: { memberCount: 1 } },
          { new: true }
        );
        console.log('[clubs.joinClub] club update result:', !!clubUpdate);
      } catch (e) {
        console.warn('Club model update skipped/error:', e.message);
      }
    }

    return res.json({ success: true, user: update });
  } catch (err) {
    console.error('/api/clubs/:id/join error', err);
    return res.status(500).json({ error: 'Server error' });
  }
}

// POST /api/clubs/:id/leave
async function leaveClub(req, res) {
  try {
    console.log('[clubs.leaveClub] called, params:', req.params, 'from', req.ip);
    const clubIdRaw = req.params.id;
    const clubId = (mongoose.Types.ObjectId.isValid(clubIdRaw) ? new mongoose.Types.ObjectId(clubIdRaw) : clubIdRaw);

    const authHeader = req.headers.authorization;
    const tokenFromHeader = authHeader ? authHeader.split(' ')[1] : null;
    const token = tokenFromHeader || (req.cookies && req.cookies.token);
    if (!token) {
      console.log('[clubs.leaveClub] no token provided');
      return res.status(401).json({ error: 'No token provided' });
    }

    let payload;
    try { payload = jwt.verify(token, (process.env.JWT_SECRET || 'devsecret').trim()); }
    catch (err) {
      console.log('[clubs.leaveClub] token verify failed:', err.message);
      return res.status(401).json({ error: 'Invalid token' });
    }

    const userId = payload.userId || payload.user || payload.id;
    console.log('[clubs.leaveClub] token payload userId:', userId);
    if (!userId) return res.status(400).json({ error: 'Invalid token payload' });

    // remove clubId from user's memberOf
    const update = await User.findByIdAndUpdate(
      userId,
      { $pull: { memberOf: clubId } },
      { new: true, select: '-password' }
    ).lean();

    console.log('[clubs.leaveClub] user update result:', !!update, update ? { _id: update._id, memberOfLen: (update.memberOf||[]).length } : null);
    if (!update) return res.status(404).json({ error: 'User not found' });

    // optionally update Club model members if present
    let Club;
    try { Club = require('../models/club'); } catch (e) { Club = null; }
    if (Club) {
      try {
        await Club.findByIdAndUpdate(
          clubId,
          { $pull: { members: userId }, $inc: { memberCount: -1 } },
          { new: true }
        );
      } catch (e) {
        console.warn('Club model update skipped/error:', e.message);
      }
    }

    return res.json({ success: true, user: update });
  } catch (err) {
    console.error('/api/clubs/:id/leave error', err);
    return res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { adminClubs, joinClub, leaveClub };