const mongoose = require('mongoose');

const NewsSchema = new mongoose.Schema({
    title: String,
    summary: String,
    image: String,
    category: String,
    author: String,
    content: String,
    date: { type: String, default: () => new Date().toLocaleDateString('vi-VN') }
}, { collection: 'news', strict: false });

module.exports = mongoose.model('News', NewsSchema);