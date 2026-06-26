const router           = require('express').Router();
const { sendZohoMail } = require('../utils/mail');
const Enquiry          = require('../models/Enquiry');

router.post('/send', async (req, res) => {
    const {
        first_name = '', last_name = '', email = '',
        phone = '', org = '', org_type = '', service = '', message = '',
    } = req.body || {};

    const errors = [];
    if (!first_name.trim()) errors.push('First name is required.');
    if (!last_name.trim())  errors.push('Last name is required.');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('A valid email is required.');
    if (!phone.trim())      errors.push('Phone number is required.');
    if (!org.trim())        errors.push('Organisation name is required.');

    if (errors.length) {
        return res.status(422).json({ success: false, message: errors.join(' ') });
    }

    // Save to database
    try {
        await Enquiry.create({ first_name, last_name, email, phone, org, org_type, service, message });
    } catch { /* non-fatal */ }

    // Send notification email
    const htmlMessage = `
        <p><strong>Name:</strong> ${first_name} ${last_name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Organisation:</strong> ${org} (${org_type || '—'})</p>
        <p><strong>Candidates / Service:</strong> ${service || '—'}</p>
        <hr>
        <p>${message.replace(/\n/g, '<br>')}</p>
    `;

    try {
        await sendZohoMail({
            to:      process.env.MAIL_TO || 'hello@examrankers.com',
            name:    `${first_name} ${last_name}`,
            subject: `New enquiry from ${first_name} — ${org}`,
            message: htmlMessage,
        });
    } catch { /* fail silently */ }

    res.json({ success: true });
});

module.exports = router;
