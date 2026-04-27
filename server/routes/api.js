const express = require('express');
console.log("AAAAAAAAAAA --- FILE API MỚI ĐÃ ĐƯỢC NẠP! --- AAAAAAAAAAA");
const router = express.Router();
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Import các Controller (giữ nguyên để không lỗi các phần khác)
const userCtrl = require('../controllers/userController');
const dataCtrl = require('../controllers/dataController');

// --- 1. XỬ LÝ CHAT AI (KEY ĐÃ ĐƯỢC ĐIỀN SẴN) ---
router.post('/chat', async (req, res) => {
    try {
        // Dán cứng Key của bạn vào đây
        const apiKey = "AIzaSyBTi32lOct_9VsvN8_A7rALxK6r7JjMpP0";

        // Log ra màn hình console để kiểm tra chắc chắn
        console.log("🔑 Đang dùng Key:", apiKey);

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash"});
        
        const userMessage = req.body.message || "Xin chào";
        const prompt = `Bạn là trợ lý thời tiết. Hãy trả lời ngắn gọn: "${userMessage}"`;
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        res.json({ reply: text });
    } catch (e) {
        console.error("❌ Lỗi AI:", e.message);
        res.json({ reply: "AI đang bị lỗi kết nối: " + e.message });
    }
});

// --- 2. CÁC ROUTE KHÁC (USER, NEWS, WARNING) ---
router.post('/login', userCtrl.login);
router.get('/users', userCtrl.getUsers);
router.post('/users', userCtrl.register);
router.post('/user-info', userCtrl.getUserInfo);
router.put('/users/profile', userCtrl.updateProfile);

router.get('/news', dataCtrl.getNews);
router.post('/news', dataCtrl.createNews);
router.delete('/news/:id', dataCtrl.deleteNews);

router.get('/warnings', dataCtrl.getWarnings);
router.post('/warnings', dataCtrl.createWarning);
router.delete('/warnings/:id', dataCtrl.deleteWarning);

module.exports = router;