// backend/controllers/authController.js
const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken'); // this is how we handle token stuff

/**
 * POST /api/auth/register
 */
exports.register = async (req, res, next) => {
  try {
    console.log('ENTER register()', req.body); // you should see email & password here

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ error: 'Email already in use.' });
    }

    // hash the password and save under the schema field name: "password"
    const hash = await bcrypt.hash(String(password), 12);
    const doc = await User.create({ email: String(email), password: hash });

    return res.status(201).json({
      user: {
        id: doc._id,
        email: doc.email,
        isAdmin: doc.isAdmin,
        adminOf: doc.adminOf, // important for admin features
      },
    });
  } catch (err) {
    console.error('REGISTER ERROR:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    return next(err);
  }
};

/**
 * POST /api/auth/login
 */
exports.login = async (req, res, next) => {
  try {
    console.log('LOGIN body:', req.body);
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log('LOGIN fail: no user');
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const ok = await bcrypt.compare(String(password), user.password);
    if (!ok) {
      console.log('LOGIN fail: wrong password');
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    console.log('LOGIN success for', email);

    // Create a JWT token for the user
    const token = jwt.sign(
      {
        userId: user._id,
        email: user.email,
        isAdmin: user.isAdmin,
        adminOf: user.adminOf, // put adminOf into token payload as well
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // return the token and user info
    return res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        isAdmin: user.isAdmin,
        adminOf: user.adminOf,
      },
    });
  } catch (err) {
    console.error('LOGIN ERROR:', err);
    return next(err);
  }
};

//for jwt autenticaimg 

exports.me = async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ error: 'No token' });
    const token = auth.split(' ')[1];
    const payload = require('jsonwebtoken').verify(token, process.env.JWT_SECRET);
    const User = require('../models/user');
    const user = await User.findById(payload.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};



   
  //const passwordHash = await bcrypt.hash(password, 12);
    /*
    const user = await User.create({ first, last, email, passwordHash });*/
   /*onsole.log('hashed password ok');
    const user = await User.create({
        email,
        password: hash,
    });


    return res.status(201).json({
      user: { id: user._id, first: user.first, last: user.last, email: user.email }
    });
  } catch (err) {
    return next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials.' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials.' });

    // const token = jwt.sign({ sub: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      user: { id: user._id, first: user.first, last: user.last, email: user.email }
      // , token
    });
  } catch (err) {
    return next(err);
  }
};*/



/*
exports.login = async (req, res) => { // user data exists
};

exports.register = async (req, res) => { // user data doesnt, login button pressed etc
};

// just what i had in mind, feel free to change it

// while there should be a "admin feature" , we can just do it manually thourgh postgres to get it working :)*/