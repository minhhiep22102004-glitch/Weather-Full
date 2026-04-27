const mongoose = require('mongoose');
require('dotenv').config(); // Đảm bảo load biến môi trường nếu chạy riêng file này

const connectDB = async () => {
    try {
        const DB_NAME = "weather_pro_db";
        // Lấy URL từ .env hoặc dùng chuỗi mặc định
        const MONGO_URL = process.env.MONGO_URI || `mongodb+srv://minhhiep22102004_db_user:WJM0Sgj5JJalCN57@cluster0.ewg9pg0.mongodb.net/${DB_NAME}?appName=Cluster0`;
        
        console.log(`⏳ Đang kết nối Database: ${DB_NAME}...`);
        
        await mongoose.connect(MONGO_URL, {
            family: 4,
            serverSelectionTimeoutMS: 5000
        });
        
        console.log("✅ KẾT NỐI DB THÀNH CÔNG!");
    } catch (err) {
        console.error("❌ Lỗi kết nối DB:", err.message);
        process.exit(1);
    }
};

// --- QUAN TRỌNG: DÒNG NÀY BẮT BUỘC PHẢI CÓ ---
module.exports = connectDB;