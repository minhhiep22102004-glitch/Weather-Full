const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

// Định nghĩa hàm chat
const chat = async (req, res) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        // Nếu không có key, trả về tin nhắn giả lập để không lỗi web
        if (!apiKey) return res.json({ reply: "Chưa có Key AI, nhưng tôi vẫn hoạt động tốt!" });

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        
        const { message } = req.body;
        const prompt = `Bạn là trợ lý thời tiết. Trả lời ngắn: "${message}"`;
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        res.json({ reply: text });
    } catch (e) {
        console.error("AI Lỗi:", e.message);
        res.json({ reply: "AI đang nghỉ ngơi xíu." });
    }
};

// Xuất ra dưới dạng Object (Cách an toàn nhất)
module.exports = {
    chat
};