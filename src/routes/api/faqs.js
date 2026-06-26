const router = require('express').Router();
const auth   = require('../../middleware/auth');
const Faq    = require('../../models/Faq');

const ok  = (res, data, message = 'OK', code = 200) => res.status(code).json({ success: true,  message, data });
const err = (res, message, code = 400)              => res.status(code).json({ success: false, message, data: null });

function toRow(doc) {
    return { ...doc, id: doc._id.toString(), _id: undefined, __v: undefined };
}

function fromBody(b = {}) {
    return {
        question:   b.question   || '',
        answer:     b.answer     || '',
        sort_order: parseInt(b.sort_order || 0, 10),
        status:     b.status     || 'active',
    };
}

// Public
router.get('/', async (_req, res) => {
    try {
        const rows = await Faq.find({ status: 'active' }).sort({ sort_order: 1 }).lean();
        ok(res, rows.map(toRow));
    } catch { err(res, 'Server error', 500); }
});

// Admin
router.get('/admin', auth, async (_req, res) => {
    try {
        const rows = await Faq.find().sort({ sort_order: 1 }).lean();
        ok(res, rows.map(toRow));
    } catch { err(res, 'Server error', 500); }
});

router.post('/admin', auth, async (req, res) => {
    try {
        const doc = await Faq.create(fromBody(req.body));
        ok(res, { id: doc._id.toString() }, 'FAQ created', 201);
    } catch { err(res, 'Server error', 500); }
});

router.put('/admin/:id', auth, async (req, res) => {
    try {
        await Faq.findByIdAndUpdate(req.params.id, fromBody(req.body));
        ok(res, [], 'Updated');
    } catch { err(res, 'Server error', 500); }
});

router.delete('/admin/:id', auth, async (req, res) => {
    try {
        await Faq.findByIdAndDelete(req.params.id);
        ok(res, [], 'Deleted');
    } catch { err(res, 'Server error', 500); }
});

module.exports = router;
