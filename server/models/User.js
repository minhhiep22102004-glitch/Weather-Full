const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: false },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: 'User' },
    status: { type: String, default: 'Active' },
    joinDate: { type: String, default: () => new Date().toLocaleDateString('vi-VN') },
    avatar: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    bio: { type: String, default: "" }
}, { collection: 'users' });

module.exports = mongoose.model('User', UserSchema);