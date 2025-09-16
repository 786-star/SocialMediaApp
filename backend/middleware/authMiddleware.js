const jwt = require("jsonwebtoken");
const HttpError = require("../models/errorModel");

const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return next(new HttpError("Unauthorized", 401));
  
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = { id: decoded.id || decoded._id };
      console.log('req.user.id:', req.user.id)
      next();
    } catch (error) {
      return next(new HttpError("Invalid token", 401));
    }
  };
  

module.exports = authMiddleware;