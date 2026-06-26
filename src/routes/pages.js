const router = require('express').Router();

function page(view, title, metaDesc = '') {
    return (_req, res) => res.render(`pages/${view}`, { page_title: title, meta_desc: metaDesc });
}

router.get('/',              page('home',          'Home'));
router.get('/about',         page('about',         'About Us'));
router.get('/services',      page('services',      'Features & Services'));
router.get('/pricing',       page('pricing',       'Pricing'));
router.get('/case-studies',  page('case_studies',  'Case Studies'));
router.get('/privacy-policy',page('privacy_policy','Privacy Policy'));
router.get('/terms',         page('terms',         'Terms of Use'));
router.get('/analytics',     page('analytics',     'Analytics'));
router.get('/live-exams',    page('live_exams',    'Live Exams'));
router.get('/question-bank', page('question_bank', 'Question Bank'));
router.get('/ai-proctoring', page('ai_proctoring', 'AI Proctoring'));
router.get('/psychometric',  page('psychometric',  'Psychometric Testing'));
router.get('/certificates',  page('certificates',  'Certificates'));
router.get('/help',          page('help',          'Help Centre'));
router.get('/docs',          page('docs',          'Documentation'));
router.get('/api-docs',      page('api_docs',      'API Docs'));
router.get('/status',        page('status',        'System Status'));
router.get('/contact',       (_req, res) => res.render('pages/contact', {
    page_title: 'Contact',
    meta_desc: 'Get in touch with ExamRankers — we respond within 24 hours.',
    error: null,
    success: false,
    old: {},
}));
router.get('/use-cases/:slug', (req, res) => res.render('pages/use_case', {
    page_title: 'Use Case',
    meta_desc: '',
    slug: req.params.slug,
}));

module.exports = router;
