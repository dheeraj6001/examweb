const router    = require('express').Router();
const BlogModel = require('../models/BlogModel');

router.get('/', async (req, res) => {
    try {
        const perPage  = 6;
        const page     = Math.max(1, parseInt(req.query.page || '1', 10));
        const category = req.query.category || null;
        const offset   = (page - 1) * perPage;

        const [total, posts, categories] = await Promise.all([
            BlogModel.countAll('published', category),
            BlogModel.getAll('published', perPage, offset, category),
            BlogModel.getCategories(),
        ]);
        const lastPage = Math.max(1, Math.ceil(total / perPage));

        res.render('pages/blog', {
            page_title:   'Blog',
            meta_desc:    'Tips, guides, and news on online exams, AI proctoring, marking & evaluation from the ExamRankers team.',
            posts,
            categories,
            total,
            per_page:     perPage,
            current_page: page,
            last_page:    lastPage,
            active_cat:   category,
        });
    } catch {
        res.status(500).render('pages/404', { page_title: 'Error', meta_desc: '' });
    }
});

router.get('/:slug', async (req, res) => {
    try {
        const post = await BlogModel.getBySlug(req.params.slug);
        if (!post) return res.status(404).render('pages/404', { page_title: '404 – Not Found', meta_desc: '' });
        res.render('pages/blog_post', {
            page_title: post.title,
            meta_desc:  post.excerpt || '',
            post,
        });
    } catch {
        res.status(404).render('pages/404', { page_title: '404 – Not Found', meta_desc: '' });
    }
});

module.exports = router;
