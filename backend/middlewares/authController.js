// api/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/User.js');
const authenticate = async (req, res, next) => {
    console.log("Authentication middleware called");
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded.id) return res.status(401).json({ message: 'Invalid token' });
    const user = await User.findById(decoded.id).select('-password');
    req.user = user;
    next();
  } catch (err) {
    console.log("Authentication error:", err.message);
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = authenticate;
