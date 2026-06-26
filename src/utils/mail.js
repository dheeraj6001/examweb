const MAIL_URL   = process.env.MAIL_API_URL   || 'https://onlinetestpanel.com/api/v1/auth/send_mail';
const MAIL_TOKEN = process.env.MAIL_API_TOKEN || '';

/**
 * Send an email via the Zoho mail relay API.
 * Mirrors the PHP sendZohoMail() curl call.
 */
async function sendZohoMail({ to, subject, message, name = 'Dear User' }) {
    const body = new URLSearchParams({ email: to, name, subject, message });

    const res = await fetch(MAIL_URL, {
        method:  'POST',
        headers: {
            'Authorization': `Bearer ${MAIL_TOKEN}`,
            'Accept':        'application/json',
        },
        body,
    });

    return res.json();
}

module.exports = { sendZohoMail };
