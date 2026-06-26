const mongoose = require('mongoose');

const BlogPostSchema = new mongoose.Schema({
    title:      { type: String, required: true },
    slug:       { type: String, required: true, unique: true },
    excerpt:    { type: String, default: '' },
    content:    { type: String, default: '' },
    category:   { type: String, default: 'General' },
    image:      { type: String, default: '' },
    status:     { type: String, default: 'draft' },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('BlogPost', BlogPostSchema, 'er_blog_posts');
