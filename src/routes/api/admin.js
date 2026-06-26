/**
 * Central admin API — all routes require JWT auth.
 * Mounted at /api/admin in server.js.
 * Frontend (admin.js ER helper) calls /api/admin/* for every CRUD operation.
 */
const router        = require('express').Router();
const auth          = require('../../middleware/auth');
const BlogModel     = require('../../models/BlogModel');
const Testimonial   = require('../../models/Testimonial');
const Faq           = require('../../models/Faq');
const SettingsModel = require('../../models/SettingsModel');
const Enquiry       = require('../../models/Enquiry');

router.use(auth);

const ok  = (res, data, msg = 'OK', code = 200) => res.status(code).json({ success: true,  message: msg, data });
const err = (res, msg, code = 400)              => res.status(code).json({ success: false, message: msg, data: null });

function toRow(doc) {
    return { ...doc, id: doc._id.toString(), _id: undefined, __v: undefined };
}

// ── Blog ─────────────────────────────────────────────────────────

router.get('/blog', async (_req, res) => {
    try { ok(res, await BlogModel.getAll()); }
    catch { err(res, 'Server error', 500); }
});

router.post('/blog', async (req, res) => {
    try {
        const b = req.body || {};
        if (!b.title) return err(res, 'Title is required');
        const id = await BlogModel.insert({
            title:    b.title,
            excerpt:  b.excerpt  || '',
            content:  b.content  || '',
            category: b.category || 'General',
            image:    b.image    || '',
            status:   b.status   || 'draft',
        });
        ok(res, { id }, 'Post created', 201);
    } catch { err(res, 'Server error', 500); }
});

router.get('/blog/:id', async (req, res) => {
    try {
        const post = await BlogModel.getById(req.params.id);
        if (!post) return err(res, 'Not found', 404);
        ok(res, post);
    } catch { err(res, 'Server error', 500); }
});

router.put('/blog/:id', async (req, res) => {
    try {
        const b = req.body || {};
        await BlogModel.update(req.params.id, {
            title:    b.title    || '',
            excerpt:  b.excerpt  || '',
            content:  b.content  || '',
            category: b.category || 'General',
            image:    b.image    || '',
            status:   b.status   || 'draft',
        });
        ok(res, [], 'Post updated');
    } catch { err(res, 'Server error', 500); }
});

router.delete('/blog/:id', async (req, res) => {
    try { await BlogModel.delete(req.params.id); ok(res, [], 'Post deleted'); }
    catch { err(res, 'Server error', 500); }
});

// ── Testimonials ──────────────────────────────────────────────────

function testiFromBody(b = {}) {
    return {
        name:           b.name            || '',
        org:            b.org             || '',
        quote:          b.quote           || '',
        stars:          parseInt(b.stars  || 5, 10),
        avatar_initial: ((b.name || 'A')[0]).toUpperCase(),
        avatar_color:   b.avatar_color    || '#1a56db',
        status:         b.status          || 'active',
        sort_order:     parseInt(b.sort_order || 0, 10),
    };
}

router.get('/testimonials', async (_req, res) => {
    try {
        const rows = await Testimonial.find().sort({ sort_order: 1 }).lean();
        ok(res, rows.map(toRow));
    } catch { err(res, 'Server error', 500); }
});

router.post('/testimonials', async (req, res) => {
    try {
        const doc = await Testimonial.create(testiFromBody(req.body));
        ok(res, { id: doc._id.toString() }, 'Created', 201);
    } catch { err(res, 'Server error', 500); }
});

router.put('/testimonials/:id', async (req, res) => {
    try {
        await Testimonial.findByIdAndUpdate(req.params.id, testiFromBody(req.body));
        ok(res, [], 'Updated');
    } catch { err(res, 'Server error', 500); }
});

router.delete('/testimonials/:id', async (req, res) => {
    try { await Testimonial.findByIdAndDelete(req.params.id); ok(res, [], 'Deleted'); }
    catch { err(res, 'Server error', 500); }
});

// ── FAQs ──────────────────────────────────────────────────────────

function faqFromBody(b = {}) {
    return {
        question:   b.question   || '',
        answer:     b.answer     || '',
        sort_order: parseInt(b.sort_order || 0, 10),
        status:     b.status     || 'active',
    };
}

router.get('/faqs', async (_req, res) => {
    try {
        const rows = await Faq.find().sort({ sort_order: 1 }).lean();
        ok(res, rows.map(toRow));
    } catch { err(res, 'Server error', 500); }
});

router.post('/faqs', async (req, res) => {
    try {
        const doc = await Faq.create(faqFromBody(req.body));
        ok(res, { id: doc._id.toString() }, 'Created', 201);
    } catch { err(res, 'Server error', 500); }
});

router.put('/faqs/:id', async (req, res) => {
    try {
        await Faq.findByIdAndUpdate(req.params.id, faqFromBody(req.body));
        ok(res, [], 'Updated');
    } catch { err(res, 'Server error', 500); }
});

router.delete('/faqs/:id', async (req, res) => {
    try { await Faq.findByIdAndDelete(req.params.id); ok(res, [], 'Deleted'); }
    catch { err(res, 'Server error', 500); }
});

// ── Settings ──────────────────────────────────────────────────────

const ALLOWED = ['site_name','site_phone','site_email','site_address',
                 'facebook_url','twitter_url','linkedin_url','youtube_url','footer_tagline'];

router.get('/settings', async (_req, res) => {
    try { ok(res, await SettingsModel.getAll()); }
    catch { err(res, 'Server error', 500); }
});

router.put('/settings', async (req, res) => {
    try {
        const b = req.body || {};
        const save = {};
        for (const k of ALLOWED) { if (b[k] !== undefined) save[k] = b[k]; }
        await SettingsModel.save(save);
        ok(res, [], 'Settings updated');
    } catch { err(res, 'Server error', 500); }
});

// ── Enquiries ─────────────────────────────────────────────────────

router.get('/enquiries', async (req, res) => {
    try {
        const page    = Math.max(1, parseInt(req.query.page  || '1',  10));
        const limit   = Math.min(50, parseInt(req.query.limit || '15', 10));
        const status  = req.query.status || null;
        const filter  = status ? { status } : {};
        const skip    = (page - 1) * limit;

        const [total, items] = await Promise.all([
            Enquiry.countDocuments(filter),
            Enquiry.find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).lean(),
        ]);

        ok(res, {
            items:     items.map(toRow),
            total,
            page,
            per_page:  limit,
            last_page: Math.max(1, Math.ceil(total / limit)),
        });
    } catch { err(res, 'Server error', 500); }
});

router.put('/enquiries/:id/read', async (req, res) => {
    try {
        await Enquiry.findByIdAndUpdate(req.params.id, { status: 'read' });
        ok(res, [], 'Marked as read');
    } catch { err(res, 'Server error', 500); }
});

router.put('/enquiries/:id/archive', async (req, res) => {
    try {
        await Enquiry.findByIdAndUpdate(req.params.id, { status: 'archived' });
        ok(res, [], 'Archived');
    } catch { err(res, 'Server error', 500); }
});

router.delete('/enquiries/:id', async (req, res) => {
    try { await Enquiry.findByIdAndDelete(req.params.id); ok(res, [], 'Deleted'); }
    catch { err(res, 'Server error', 500); }
});

module.exports = router;
