/**
 * Run once to seed the MongoDB database:
 *   node src/config/setup.js
 */
require('dotenv').config();
const bcrypt      = require('bcrypt');
const mongoose    = require('mongoose');
const Admin       = require('../models/Admin');
const Setting     = require('../models/Setting');
const Testimonial = require('../models/Testimonial');
const Faq         = require('../models/Faq');

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Default admin
    const existing = await Admin.findOne({ username: 'admin' });
    if (!existing) {
        const hash = await bcrypt.hash('admin123', 10);
        await Admin.create({ name: 'Administrator', username: 'admin', email: 'admin@examrankers.com', password: hash });
        console.log('Admin created — username: admin  password: admin123');
    }

    // Default settings
    for (const [k, v] of [
        ['site_name','ExamRankers'],['site_phone','+91 98765 43210'],
        ['site_email','info@examrankers.com'],['site_address','New Delhi, India'],
        ['facebook_url','#'],['twitter_url','#'],['linkedin_url','#'],['youtube_url','#'],
        ['footer_tagline',"India's most trusted online exam & marking platform."],
    ]) {
        await Setting.updateOne({ setting_key: k }, { $setOnInsert: { setting_value: v } }, { upsert: true });
    }

    // Sample testimonials
    if (!(await Testimonial.countDocuments())) {
        await Testimonial.insertMany([
            { name:'Dr. Rajesh Sharma', org:'Controller of Exams, NIT Surat',    quote:'The auto-marking engine saved our faculty 200+ hours per semester.',                   stars:5, avatar_initial:'R', avatar_color:'#1a56db', status:'active', sort_order:1 },
            { name:'Priya Nair',        org:'Director, EduVision Academy',        quote:'JEE mock tests for 50,000 students with zero downtime. Rock solid.',                   stars:5, avatar_initial:'P', avatar_color:'#0d9488', status:'active', sort_order:2 },
            { name:'Amit Verma',        org:'Head of Certification, SkillBridge', quote:'Blind marking with double moderation replaced months of manual paper handling.',       stars:5, avatar_initial:'A', avatar_color:'#7c3aed', status:'active', sort_order:3 },
        ]);
    }

    // Sample FAQs
    if (!(await Faq.countDocuments())) {
        await Faq.insertMany([
            { question:'Is there a free trial?',      answer:'Yes — all plans come with a 30-day free trial, no credit card required.', sort_order:1, status:'active' },
            { question:'How quickly can we go live?', answer:'Most clients are up and running within 24 hours.',                         sort_order:2, status:'active' },
            { question:'Is the platform secure?',     answer:'ExamRankers is ISO 27001 certified and SOC 2 Type II compliant.',         sort_order:3, status:'active' },
        ]);
    }

    console.log('Database setup complete.');
    await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });
