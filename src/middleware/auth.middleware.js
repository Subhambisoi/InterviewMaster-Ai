const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
    // Try to get token from cookies or authorization header
    let token = req.cookies?.token;
    
    if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
        token = req.headers.authorization.split(" ")[1];
    }
    
    if (!token) {
        return res.status(401).json({ message: "Authentication token is missing. Please sign in." });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid or expired token. please sign in again." });
    }
}

module.exports = authMiddleware;
