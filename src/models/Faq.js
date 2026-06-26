const mongoose = require('mongoose');

const FaqSchema = new mongoose.Schema({
    question:   { type: String, required: true },
    answer:     { type: String, required: true },
    sort_order: { type: Number, default: 0 },
    status:     { type: String, default: 'active' },
});

module.exports = mongoose.model('Faq', FaqSchema, 'er_faqs');
