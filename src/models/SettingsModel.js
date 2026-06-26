const Setting = require('./Setting');

const SettingsModel = {
    async getAll() {
        const rows = await Setting.find().lean();
        return Object.fromEntries(rows.map(r => [r.setting_key, r.setting_value]));
    },

    async get(key, defaultVal = '') {
        const row = await Setting.findOne({ setting_key: key }).lean();
        return row ? row.setting_value : defaultVal;
    },

    async save(data) {
        const ops = Object.entries(data).map(([key, value]) => ({
            updateOne: {
                filter: { setting_key: key },
                update: { $set: { setting_value: value } },
                upsert: true,
            },
        }));
        if (ops.length) await Setting.bulkWrite(ops);
    },
};

module.exports = SettingsModel;
