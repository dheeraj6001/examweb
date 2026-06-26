/**
 * Set or reset the admin password.
 * Usage:
 *   node src/config/set-admin-password.js               → sets password to Admin@123 for email "admin"
 *   node src/config/set-admin-password.js mypassword    → custom password
 *   node src/config/set-admin-password.js mypassword admin@example.com  → custom email
 */
require('dotenv').config();
const bcrypt   = require('bcrypt');
const mongoose = require('mongoose');
const Admin    = require('../models/Admin');

async function main() {
    await mongoose.connect(process.env.MONGO_URI);

    const password = process.argv[2] || 'Admin@123';
    const email    = process.argv[3] || 'admin';

    const hash = await bcrypt.hash(password, 10);

    const result = await Admin.updateOne(
        { email },
        { $set: { password: hash, name: 'Administrator' } }
    );

    if (result.matchedCount === 0) {
        console.log(`No admin found with email "${email}". Creating one…`);
        await Admin.create({ email, password: hash, name: 'Administrator' });
    }

    console.log('✓ Password set successfully');
    console.log(`  Login field (email): ${email}`);
    console.log(`  Password:            ${password}`);

    await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });
