const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
    const header = req.headers['authorization'] || '';
    const match = header.match(/Bearer\s+(.+)/i);
    if (!match) return res.status(401).json({ success: false, message: 'Unauthorized — no token', data: null });

    try {
        req.admin = jwt.verify(match[1], process.env.JWT_SECRET);
        next();
    } catch {
        return res.status(401).json({ success: false, message: 'Unauthorized — invalid or expired token', data: null });
    }
}

module.exports = authMiddleware;
