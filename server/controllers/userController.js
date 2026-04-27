const User = require('../models/User');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || user.password !== password) {
            return res.status(400).json({ error: "Email hoặc mật khẩu sai" });
        }
        res.json({ message: "OK", user });
    } catch (e) { res.status(500).json({ error: "Lỗi Server" }); }
};

exports.register = async (req, res) => {
    try {
        const { email } = req.body;
        if (await User.findOne({ email })) return res.status(400).json({ error: "Email đã tồn tại" });
        const newUser = new User(req.body);
        await newUser.save();
        res.json({ message: "Thành công", data: newUser });
    } catch (e) {
        console.log("❌ LỖI CRASH BACKEND ĐÂY NÀY:", e);
        res.status(500).json({ 
          error: "Lỗi tạo tài khoản", 
          chitiet: e.message 
        }); 
      }
};

exports.getUsers = async (req, res) => {
    const users = await User.find().sort({ _id: -1 });
    res.json(users);
};

exports.getUserInfo = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        user ? res.json(user) : res.status(404).json({ error: "User not found" });
    } catch (e) { res.status(500).json({ error: "Lỗi Server" }); }
};

exports.updateProfile = async (req, res) => {
    try {
        const { email, ...data } = req.body;
        const updatedUser = await User.findOneAndUpdate({ email }, { $set: data }, { new: true });
        if (!updatedUser) return res.status(404).json({ error: "User không tồn tại" });
        res.json({ message: "Cập nhật thành công", user: updatedUser });
    } catch (e) { res.status(500).json({ error: e.message }); }
};