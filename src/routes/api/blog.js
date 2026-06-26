const router    = require('express').Router();
const auth      = require('../../middleware/auth');
const BlogModel = require('../../models/BlogModel');

const ok  = (res, data, message = 'OK', code = 200) => res.status(code).json({ success: true,  message, data });
const err = (res, message, code = 400)              => res.status(code).json({ success: false, message, data: null });

// Public
router.get('/', async (_req, res) => {
    try { ok(res, await BlogModel.getAll('published')); }
    catch { err(res, 'Server error', 500); }
});

router.get('/:slug', async (req, res) => {
    try {
        const post = await BlogModel.getBySlug(req.params.slug);
        if (!post) return err(res, 'Post not found', 404);
        ok(res, post);
    } catch { err(res, 'Server error', 500); }
});

// Admin
router.get('/admin/list', auth, async (_req, res) => {
    try { ok(res, await BlogModel.getAll()); }
    catch { err(res, 'Server error', 500); }
});

router.post('/admin/list', auth, async (req, res) => {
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

router.get('/admin/:id', auth, async (req, res) => {
    try {
        const post = await BlogModel.getById(req.params.id);
        if (!post) return err(res, 'Not found', 404);
        ok(res, post);
    } catch { err(res, 'Server error', 500); }
});

router.put('/admin/:id', auth, async (req, res) => {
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

router.delete('/admin/:id', auth, async (req, res) => {
    try {
        await BlogModel.delete(req.params.id);
        ok(res, [], 'Post deleted');
    } catch { err(res, 'Server error', 500); }
});

module.exports = router;
