const router        = require('express').Router();
const auth          = require('../../middleware/auth');
const SettingsModel = require('../../models/SettingsModel');

const ok  = (res, data, message = 'OK', code = 200) => res.status(code).json({ success: true,  message, data });
const err = (res, message, code = 400)              => res.status(code).json({ success: false, message, data: null });

const ALLOWED = ['site_name','site_phone','site_email','site_address',
                 'facebook_url','twitter_url','linkedin_url','youtube_url','footer_tagline'];

// Public
router.get('/', async (_req, res) => {
    try { ok(res, await SettingsModel.getAll()); }
    catch { err(res, 'Server error', 500); }
});

// Admin
router.get('/admin', auth, async (_req, res) => {
    try { ok(res, await SettingsModel.getAll()); }
    catch { err(res, 'Server error', 500); }
});

router.put('/admin', auth, async (req, res) => {
    try {
        const b = req.body || {};
        const save = {};
        for (const k of ALLOWED) { if (b[k] !== undefined) save[k] = b[k]; }
        await SettingsModel.save(save);
        ok(res, [], 'Settings updated');
    } catch { err(res, 'Server error', 500); }
});

module.exports = router;
