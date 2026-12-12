const jwt = require('jsonwebtoken');

// Verifies the cookie; if `roles` is given, also checks the user's role.
const verify = (roles) => (req, res, next) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ message: "Unauthorized" });
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    if (roles && !roles.includes(req.user.role)) {
        return res.status(403).json({ message: "You don't have access to this resource" });
    }
    next();
};

module.exports = {
    authUser: verify(),                    // any logged-in user
    authArtist: verify(['artist', 'admin']) // artists only
};
