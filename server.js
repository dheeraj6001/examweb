require('dotenv').config();
const express       = require('express');
const cors          = require('cors');
const morgan        = require('morgan');
const path          = require('path');
const { connectDb } = require('./src/config/db');

async function start() {
    await connectDb();

    const app = express();

    // ── Middleware ───────────────────────────────────────────────
    app.use(cors({ origin: '*', methods: ['GET','POST','PUT','DELETE','OPTIONS'], allowedHeaders: ['Content-Type','Authorization'] }));
    app.use(morgan('dev'));
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use(express.static(path.join(__dirname, 'public')));

    // ── View engine ──────────────────────────────────────────────
    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, 'src', 'views'));

    app.locals.baseUrl     = (p = '') => `/${p}`.replace(/\/+/g, '/');
    app.locals.currentYear = () => new Date().getFullYear();

    // ── API Routes ───────────────────────────────────────────────
    app.use('/api/auth',         require('./src/routes/api/auth'));
    app.use('/api/admin',        require('./src/routes/api/admin'));
    app.use('/api/blog',         require('./src/routes/api/blog'));
    app.use('/api/testimonials', require('./src/routes/api/testimonials'));
    app.use('/api/faqs',         require('./src/routes/api/faqs'));
    app.use('/api/settings',     require('./src/routes/api/settings'));

    // ── Web Routes ───────────────────────────────────────────────
    app.use('/admin',   require('./src/routes/admin'));
    app.use('/blog',    require('./src/routes/blog'));
    app.use('/contact', require('./src/routes/contact'));
    app.use('/',        require('./src/routes/pages'));

    // ── 404 ──────────────────────────────────────────────────────
    app.use((_req, res) => res.status(404).render('pages/404', { page_title: '404 – Not Found', meta_desc: '' }));

    // ── Start ────────────────────────────────────────────────────
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`ExamRankers running on http://localhost:${PORT}`));
}

start().catch(err => { console.error(err); process.exit(1); });
