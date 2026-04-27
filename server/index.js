require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const dns = require('dns');
const { GoogleGenerativeAI } = require("@google/generative-ai");

dns.setServers(['8.8.8.8', '8.8.4.4']);

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// 1. KẾT NỐI DB (Lấy từ biến môi trường)
const connectDB = async () => {
    try {
        // Nếu không tìm thấy biến thì báo lỗi ngay
        if (!process.env.MONGO_URL) {
            throw new Error("Chưa cấu hình MONGO_URL trong file .env!");
        }

        console.log(`⏳ Đang kết nối Database...`);
        // Dùng biến process.env.MONGO_URL thay cho chuỗi cứng
        await mongoose.connect(process.env.MONGO_URL, { 
            family: 4, 
            serverSelectionTimeoutMS: 5000 
        });
        console.log("✅ KẾT NỐI DB THÀNH CÔNG!");
    } catch (err) {
        console.error("❌ Lỗi kết nối DB:", err.message);
    }
};
connectDB();

// 2. LOGIC AI (ĐÃ DÙNG MODEL CHUẨN: gemini-2.5-flash)
app.post('/api/chat', async (req, res) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY; 
        const genAI = new GoogleGenerativeAI(apiKey);
        
        // ĐÂY LÀ CHÌA KHÓA THÀNH CÔNG:
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        
        const userMessage = req.body.message || "Xin chào";
        console.log(`🤖 Đang hỏi AI câu: "${userMessage}"`);

        const result = await model.generateContent(userMessage);
        const response = await result.response;
        const text = response.text();
        
        console.log("✅ AI ĐÃ TRẢ LỜI!");
        res.json({ reply: text });
    } catch (e) {
        console.error("❌ Lỗi AI:", e.message);
        res.json({ reply: "Lỗi kết nối AI: " + e.message });
    }
});

// 3. API & FRONTEND
try {
    const apiRoutes = require('./routes/api');
    app.use('/api', apiRoutes);
} catch (e) {}

const clientBuildPath = path.join(__dirname, '../client/dist');
app.use(express.static(clientBuildPath));
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(clientBuildPath, 'index.html'));
});

const PORT = 5002;
app.listen(PORT, () => {
    console.log(`🚀 SERVER CHẠY TẠI: http://localhost:${PORT}`);
});