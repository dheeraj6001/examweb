const mongoose = require('mongoose');

const EnquirySchema = new mongoose.Schema({
    first_name: { type: String, required: true },
    last_name:  { type: String, required: true },
    email:      { type: String, required: true },
    phone:      { type: String, default: '' },
    org:        { type: String, default: '' },
    org_type:   { type: String, default: '' },
    service:    { type: String, default: '' },
    message:    { type: String, default: '' },
    status:     { type: String, default: 'new' },   // new | read | archived
    created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Enquiry', EnquirySchema, 'enquiries');
