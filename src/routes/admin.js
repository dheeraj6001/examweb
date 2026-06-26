const router = require('express').Router();

function adminPage(view, title) {
    return (_req, res) => res.render(`admin/${view}`, { page_title: title });
}

router.get('/',                  adminPage('dashboard',   'Dashboard'));
router.get('/login',             (_req, res) => res.render('admin/login', { page_title: 'Admin Login' }));
router.get('/logout',            (_req, res) => res.redirect('/admin/login'));
router.get('/dashboard',         adminPage('dashboard',   'Dashboard'));
router.get('/blog',              adminPage('blog_list',   'Blog Posts'));
router.get('/blog/create',       adminPage('blog_form',   'New Post'));
router.get('/blog/edit/:id',     adminPage('blog_form',   'Edit Post'));
router.get('/settings',          adminPage('settings',    'Site Settings'));
router.get('/testimonials',      adminPage('testimonials','Testimonials'));
router.get('/faqs',              adminPage('faqs',        'FAQs'));
router.get('/enquiries',         adminPage('enquiries',   'Enquiries'));

module.exports = router;
