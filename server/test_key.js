// File: server/test_key.js
const https = require('https');

// Key của bạn
const API_KEY = "AIzaSyADQxa42Gjw_WCWUwa10q1D-Ufu8f0zz2M"; 

const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

console.log("🕵️‍♂️ Đang kiểm tra danh sách Model...");

https.get(url, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    try {
      const jsonData = JSON.parse(data);
      
      if (jsonData.error) {
        console.error("❌ KEY BỊ LỖI RỒI:");
        console.error(jsonData.error.message);
      } else if (jsonData.models) {
        console.log("✅ KEY NGON! Danh sách Model dùng được:");
        // Lọc ra các model Gemini
        const geminiModels = jsonData.models
            .filter(m => m.name.includes('gemini'))
            .map(m => m.name.replace('models/', ''));
            
        console.log(geminiModels.join('\n'));
        console.log("-----------------------------------");
        console.log(`👉 Hãy dùng tên: "${geminiModels[0]}" trong code!`);
      } else {
        console.log("⚠️ Key chạy được nhưng không thấy Model nào cả (Lạ nhỉ?)");
        console.log(data);
      }
    } catch (e) {
      console.error("Lỗi phân tích dữ liệu:", e.message);
    }
  });

}).on("error", (err) => {
  console.error("❌ Lỗi Mạng (Không kết nối được Google):", err.message);
});