const mongoose = require('mongoose');

const AdminSchema = new mongoose.Schema({
    name:       { type: String, default: 'Administrator' },
    email:      { type: String, required: true, unique: true },
    password:   { type: String, default: null },
    created_at: { type: Date, default: Date.now },
}, { strict: false });

module.exports = mongoose.model('Admin', AdminSchema, 'admins');
