const mongoose = require('mongoose');

const WarningSchema = new mongoose.Schema({
    title: String,
    level: String,
    location: String,
    content: String,
    date: { type: String, default: () => new Date().toLocaleDateString('vi-VN') }
}, { collection: 'warnings' });

module.exports = mongoose.model('Warning', WarningSchema);