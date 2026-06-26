const mongoose = require('mongoose');

const SettingSchema = new mongoose.Schema({
    setting_key:   { type: String, required: true, unique: true },
    setting_value: { type: String, default: '' },
});

module.exports = mongoose.model('Setting', SettingSchema, 'er_settings');
