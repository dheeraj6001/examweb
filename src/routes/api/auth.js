const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt    = require('jsonwebtoken');
const Admin  = require('../../models/Admin');

const TTL = () => parseInt(process.env.JWT_TTL || '86400', 10);

router.post('/login', async (req, res) => {
    try {
        const { username = '', password = '' } = req.body || {};

        // Document stores the login identifier in the 'email' field
        const admin = await Admin.findOne({ email: username.trim() }).lean();

        if (!admin) {
            return res.status(401).json({ success: false, message: 'Invalid username or password', data: null });
        }

        if (!admin.password) {
            return res.status(401).json({ success: false, message: 'Password not set. Run: node src/config/set-admin-password.js', data: null });
        }

        if (!(await bcrypt.compare(password, admin.password))) {
            return res.status(401).json({ success: false, message: 'Invalid username or password', data: null });
        }

        const token = jwt.sign(
            { sub: admin._id.toString(), name: admin.name || 'Administrator', email: admin.email },
            process.env.JWT_SECRET,
            { expiresIn: TTL() }
        );

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                expires_in: TTL(),
                admin: { id: admin._id.toString(), name: admin.name || 'Administrator', email: admin.email },
            },
        });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Server error', data: null });
    }
});

router.post('/logout', (_req, res) => {
    res.json({ success: true, message: 'Logged out', data: [] });
});

router.get('/me', require('../../middleware/auth'), (req, res) => {
    const { sub: id, name, email } = req.admin;
    res.json({ success: true, message: 'OK', data: { id, name, email } });
});

module.exports = router;
