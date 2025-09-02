// api/middleware/roleMiddleware.js
const authorizeRoles = (...allowedRoles) => {
  try {
    
    return (req, res, next) => {
      console.log("Role authorization middleware called", req.user);
      
      const user = req.user; // assuming JWT decoded user is in req.user
      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({ message: "Access denied: insufficient permissions" });
      }   
      next();
    };
  } catch (error) {
    console.log("Role authorization error:", error.message);
    
    res.status(500).json({ message: error.message });
  }
  };
  
  module.exports = authorizeRoles;
  