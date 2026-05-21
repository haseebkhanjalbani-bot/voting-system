// backend/src/middleware/adminMiddleware.js

const adminMiddleware = (req, res, next) => {
  // authMiddleware must run before this
  // req.user is set by authMiddleware
  if (req.user && req.user.role === 'admin') {
    next(); // User is admin, allow access
  } else {
    return res.status(403).json({ message: 'Access denied. Admins only.' });
  }
};

module.exports = adminMiddleware;