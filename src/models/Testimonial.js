const mongoose = require('mongoose');

const TestimonialSchema = new mongoose.Schema({
    name:           { type: String, required: true },
    org:            { type: String, default: '' },
    quote:          { type: String, required: true },
    stars:          { type: Number, default: 5 },
    avatar_initial: { type: String, default: 'A' },
    avatar_color:   { type: String, default: '#1a56db' },
    status:         { type: String, default: 'active' },
    sort_order:     { type: Number, default: 0 },
});

module.exports = mongoose.model('Testimonial', TestimonialSchema, 'er_testimonials');
